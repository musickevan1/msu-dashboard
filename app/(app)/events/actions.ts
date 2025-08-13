'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { eventSchema, eventUpdateSchema } from '@/lib/validation'

export async function getEvents() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Unauthorized' }
  }

  const { data, error } = await supabase
    .from('events')
    .select(`
      *,
      course:courses(
        id,
        code,
        name,
        color
      )
    `)
    .eq('user_id', user.id)
    .order('start_time', { ascending: true })

  if (error) {
    console.error('Error fetching events:', error)
    return { error: error.message }
  }

  return { data }
}

export async function getEventsByDateRange(startDate: string, endDate: string) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Unauthorized' }
  }

  const { data, error } = await supabase
    .from('events')
    .select(`
      *,
      course:courses(
        id,
        code,
        name,
        color
      )
    `)
    .eq('user_id', user.id)
    .gte('start_time', startDate)
    .lte('end_time', endDate)
    .order('start_time', { ascending: true })

  if (error) {
    console.error('Error fetching events by date range:', error)
    return { error: error.message }
  }

  return { data }
}

export async function createEvent(formData: FormData) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Unauthorized' }
  }

  // Parse form data
  const rawData = {
    title: formData.get('title'),
    description: formData.get('description'),
    start_time: formData.get('start_time'),
    end_time: formData.get('end_time'),
    all_day: formData.get('all_day') === 'true',
    event_type: formData.get('event_type'),
    color: formData.get('color'),
    location: formData.get('location'),
    course_id: formData.get('course_id'),
    is_recurring: formData.get('is_recurring') === 'true',
    recurrence_pattern: formData.get('recurrence_pattern') ? 
      JSON.parse(formData.get('recurrence_pattern') as string) : null,
    recurrence_end: formData.get('recurrence_end'),
  }

  // Validate data
  const validation = eventSchema.safeParse(rawData)
  if (!validation.success) {
    return { error: validation.error.issues[0].message }
  }

  // Create event
  const { data, error } = await supabase
    .from('events')
    .insert({
      ...validation.data,
      user_id: user.id,
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating event:', error)
    return { error: error.message }
  }

  // Handle recurring events
  if (validation.data.is_recurring && validation.data.recurrence_pattern && validation.data.recurrence_end) {
    await createRecurringEvents(data.id, {
      ...validation.data,
      recurrence_pattern: validation.data.recurrence_pattern,
      recurrence_end: validation.data.recurrence_end
    }, user.id)
  }

  revalidatePath('/calendar')
  return { data }
}

export async function updateEvent(id: string, formData: FormData) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Unauthorized' }
  }

  // Parse form data
  const rawData = {
    title: formData.get('title'),
    description: formData.get('description'),
    start_time: formData.get('start_time'),
    end_time: formData.get('end_time'),
    all_day: formData.get('all_day') === 'true',
    event_type: formData.get('event_type'),
    color: formData.get('color'),
    location: formData.get('location'),
    course_id: formData.get('course_id'),
  }

  // Validate data
  const validation = eventUpdateSchema.safeParse(rawData)
  if (!validation.success) {
    return { error: validation.error.issues[0].message }
  }

  // Update event
  const { data, error } = await supabase
    .from('events')
    .update({
      ...validation.data,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single()

  if (error) {
    console.error('Error updating event:', error)
    return { error: error.message }
  }

  revalidatePath('/calendar')
  return { data }
}

export async function deleteEvent(id: string) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Unauthorized' }
  }

  const { error } = await supabase
    .from('events')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    console.error('Error deleting event:', error)
    return { error: error.message }
  }

  revalidatePath('/calendar')
  return { success: true }
}

export async function deleteRecurringSeries(parentEventId: string) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Unauthorized' }
  }

  // Delete all events in the series
  const { error } = await supabase
    .from('events')
    .delete()
    .or(`id.eq.${parentEventId},parent_event_id.eq.${parentEventId}`)
    .eq('user_id', user.id)

  if (error) {
    console.error('Error deleting recurring series:', error)
    return { error: error.message }
  }

  revalidatePath('/calendar')
  return { success: true }
}

// Helper function to create recurring events
async function createRecurringEvents(
  parentId: string,
  eventData: {
    recurrence_pattern: { type: string; interval: number; days?: string[] } | null
    recurrence_end: string | null
    start_time: string
    end_time: string
    [key: string]: unknown
  },
  userId: string
) {
  const supabase = await createClient()
  const { recurrence_pattern, recurrence_end, start_time, end_time } = eventData
  
  if (!recurrence_pattern || !recurrence_end) return

  const events = []
  const startDate = new Date(start_time)
  const endDate = new Date(end_time)
  const recurrenceEndDate = new Date(recurrence_end)
  const duration = endDate.getTime() - startDate.getTime()

  const currentDate = new Date(startDate)
  currentDate.setDate(currentDate.getDate() + recurrence_pattern.interval)

  while (currentDate <= recurrenceEndDate) {
    // Check if this day matches the pattern
    if (shouldCreateEvent(currentDate, recurrence_pattern)) {
      const newStartTime = new Date(currentDate)
      const newEndTime = new Date(currentDate.getTime() + duration)

      events.push({
        ...eventData,
        user_id: userId,
        parent_event_id: parentId,
        start_time: newStartTime.toISOString(),
        end_time: newEndTime.toISOString(),
        is_recurring: false, // Child events are not marked as recurring
      })
    }

    // Move to next potential date based on pattern type
    switch (recurrence_pattern.type) {
      case 'daily':
        currentDate.setDate(currentDate.getDate() + recurrence_pattern.interval)
        break
      case 'weekly':
        currentDate.setDate(currentDate.getDate() + (recurrence_pattern.interval * 7))
        break
      case 'monthly':
        currentDate.setMonth(currentDate.getMonth() + recurrence_pattern.interval)
        break
      default:
        return
    }
  }

  if (events.length > 0) {
    const { error } = await supabase
      .from('events')
      .insert(events)

    if (error) {
      console.error('Error creating recurring events:', error)
    }
  }
}

function shouldCreateEvent(date: Date, pattern: { type: string; interval: number; days?: string[] }): boolean {
  if (pattern.type === 'daily') {
    return true
  }

  if (pattern.type === 'weekly' && pattern.days) {
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase()
    return pattern.days.includes(dayName)
  }

  if (pattern.type === 'monthly') {
    return true
  }

  return false
}

// Get events for a specific course
export async function getEventsByCourse(courseId: string) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Unauthorized' }
  }

  const { data, error } = await supabase
    .from('events')
    .select(`
      *,
      course:courses(
        id,
        code,
        name,
        color
      )
    `)
    .eq('user_id', user.id)
    .eq('course_id', courseId)
    .order('start_time', { ascending: true })

  if (error) {
    console.error('Error fetching events by course:', error)
    return { error: error.message }
  }

  return { data }
}

// Get upcoming events (next 7 days)
export async function getUpcomingEvents() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Unauthorized' }
  }

  const now = new Date()
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

  const { data, error } = await supabase
    .from('events')
    .select(`
      *,
      course:courses(
        id,
        code,
        name,
        color
      )
    `)
    .eq('user_id', user.id)
    .gte('start_time', now.toISOString())
    .lte('start_time', nextWeek.toISOString())
    .order('start_time', { ascending: true })
    .limit(10)

  if (error) {
    console.error('Error fetching upcoming events:', error)
    return { error: error.message }
  }

  return { data }
}