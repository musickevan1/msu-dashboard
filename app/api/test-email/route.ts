import { NextRequest, NextResponse } from 'next/server'
import { sendDailyDigest, sendDueSoonNotification } from '@/lib/email'
import type { Assignment, Task } from '@/lib/types'

// Test endpoint - only available in development
export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not available in production' }, { status: 404 })
  }

  try {
    const { type, email } = await request.json()

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    if (type === 'digest') {
      // Test daily digest with mock data
      const mockAssignment: Assignment = {
        id: '1',
        user_id: 'test',
        course_id: '1',
        title: 'Math 101 Problem Set 3',
        due_at: new Date().toISOString(),
        status: 'not_started',
        type: 'homework',
        priority: 'high',
        tags: ['calculus', 'derivatives'],
        notes: 'Focus on chain rule problems',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        course: {
          id: '1',
          user_id: 'test',
          name: 'Calculus I',
          code: 'MATH 101',
          color: '#3b82f6',
          meeting_days: [1, 3, 5],
          semester: 'Fall 2024',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      }

      const mockTask: Task = {
        id: '2',
        user_id: 'test',
        title: 'Review lecture notes for midterm',
        due_at: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // 2 hours from now
        completed_at: null,
        priority: 'medium',
        tags: ['study', 'midterm'],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }

      const overdueAssignment: Assignment = {
        ...mockAssignment,
        id: '3',
        title: 'Chemistry Lab Report',
        due_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // Yesterday
        course: {
          ...mockAssignment.course!,
          id: '2',
          name: 'General Chemistry',
          code: 'CHEM 101',
          color: '#f59e0b'
        }
      }

      const result = await sendDailyDigest({
        user_email: email,
        today_assignments: [mockAssignment],
        today_tasks: [mockTask],
        overdue_assignments: [overdueAssignment],
        overdue_tasks: [],
        due_soon_assignments: [],
        due_soon_tasks: []
      })

      return NextResponse.json(result)

    } else if (type === 'due-soon') {
      // Test due soon notification
      const mockAssignment: Assignment = {
        id: '1',
        user_id: 'test',
        course_id: '1',
        title: 'Physics Quiz - Kinematics',
        due_at: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(), // 4 hours from now
        status: 'not_started',
        type: 'quiz',
        priority: 'high',
        tags: ['physics', 'kinematics'],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        course: {
          id: '1',
          user_id: 'test',
          name: 'Physics 201',
          code: 'PHYS 201',
          color: '#10b981',
          meeting_days: [2, 4],
          semester: 'Fall 2024',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      }

      const result = await sendDueSoonNotification(email, mockAssignment, 4)
      return NextResponse.json(result)

    } else {
      return NextResponse.json({ error: 'Invalid type. Use "digest" or "due-soon"' }, { status: 400 })
    }

  } catch (error) {
    console.error('Test email error:', error)
    return NextResponse.json({ error: 'Failed to send test email' }, { status: 500 })
  }
}

export async function GET() {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not available in production' }, { status: 404 })
  }

  return NextResponse.json({
    message: 'Email testing endpoint',
    usage: {
      method: 'POST',
      body: {
        type: '"digest" or "due-soon"',
        email: 'your-email@example.com'
      }
    },
    examples: [
      {
        description: 'Test daily digest',
        curl: 'curl -X POST http://localhost:3000/api/test-email -H "Content-Type: application/json" -d \'{"type": "digest", "email": "your-email@example.com"}\''
      },
      {
        description: 'Test due soon notification',
        curl: 'curl -X POST http://localhost:3000/api/test-email -H "Content-Type: application/json" -d \'{"type": "due-soon", "email": "your-email@example.com"}\''
      }
    ]
  })
}