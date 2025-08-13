import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { sendDailyDigest } from '@/lib/email'
import { getTodayRange, getUpcomingRange, isOverdue, isDueSoon } from '@/lib/dates'
import type { Assignment, Task } from '@/lib/types'

export async function POST(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const supabase = await createServiceClient()
    const { start: todayStart, end: todayEnd } = getTodayRange()
    const { end: upcomingEnd } = getUpcomingRange(1) // Next 24 hours

    // Get all users who have email notifications enabled
    // For now, we'll send to all users - in M3 we'll add user preferences
    const { data: users, error: usersError } = await supabase.auth.admin.listUsers()
    
    if (usersError) {
      console.error('Error fetching users:', usersError)
      return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 })
    }

    let emailsSent = 0
    let errors = 0

    for (const user of users.users) {
      if (!user.email) continue

      try {
        // Fetch user's assignments and tasks
        const [assignmentsResult, tasksResult] = await Promise.all([
          supabase
            .from('assignments')
            .select(`
              *,
              course:courses(*)
            `)
            .eq('user_id', user.id)
            .gte('due_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()) // Past week to catch overdue
            .lte('due_at', upcomingEnd),
          
          supabase
            .from('tasks')
            .select(`
              *,
              course:courses(*),
              assignment:assignments(*)
            `)
            .eq('user_id', user.id)
            .gte('due_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
            .lte('due_at', upcomingEnd)
            .not('due_at', 'is', null)
        ])

        if (assignmentsResult.error || tasksResult.error) {
          console.error('Error fetching data for user:', user.id, assignmentsResult.error, tasksResult.error)
          errors++
          continue
        }

        const assignments = assignmentsResult.data as Assignment[]
        const tasks = tasksResult.data as Task[]

        // Categorize items
        const today_assignments = assignments.filter(a => 
          a.due_at >= todayStart && a.due_at <= todayEnd && a.status !== 'done'
        )
        const today_tasks = tasks.filter(t => 
          t.due_at && t.due_at >= todayStart && t.due_at <= todayEnd && !t.completed_at
        )
        
        const overdue_assignments = assignments.filter(a => 
          isOverdue(a.due_at) && a.status !== 'done'
        )
        const overdue_tasks = tasks.filter(t => 
          t.due_at && isOverdue(t.due_at) && !t.completed_at
        )
        
        const due_soon_assignments = assignments.filter(a => 
          isDueSoon(a.due_at, 24) && a.status !== 'done' && 
          !(a.due_at >= todayStart && a.due_at <= todayEnd) // Exclude today's items
        )
        const due_soon_tasks = tasks.filter(t => 
          t.due_at && isDueSoon(t.due_at, 24) && !t.completed_at &&
          !(t.due_at >= todayStart && t.due_at <= todayEnd)
        )

        // Send digest email
        const result = await sendDailyDigest({
          user_email: user.email,
          today_assignments,
          today_tasks,
          overdue_assignments,
          overdue_tasks,
          due_soon_assignments,
          due_soon_tasks
        })

        if (result.success) {
          emailsSent++
        } else {
          console.error('Failed to send digest to:', user.email, result.error)
          errors++
        }

      } catch (error) {
        console.error('Error processing user:', user.id, error)
        errors++
      }
    }

    return NextResponse.json({
      success: true,
      emailsSent,
      errors,
      totalUsers: users.users.length
    })

  } catch (error) {
    console.error('Daily digest cron error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// For testing purposes - remove in production
export async function GET(request: NextRequest) {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not available in production' }, { status: 404 })
  }
  
  // Allow testing the endpoint in development
  return POST(request)
}