'use client'

import { useEffect, useState } from 'react'
import { FullCalendarComponent } from '@/components/calendar/FullCalendarComponent'
import { EventModal } from '@/components/calendar/EventModal'
import { getCourses } from '../courses/actions'
import { getEvents, createEvent, updateEvent, deleteEvent } from '../events/actions'
import { Card, CardContent } from '@/components/ui/card'
import { Calendar } from 'lucide-react'
import { toast } from 'sonner'
import type { Course, CalendarEvent, Event, EventType } from '@/lib/types'

function CalendarSkeleton() {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="h-96 bg-muted rounded animate-pulse" />
      </CardContent>
    </Card>
  )
}

// Helper function to transform database events to UI format
function transformDatabaseEvent(event: CalendarEvent): Event {
  return {
    id: event.id,
    user_id: event.user_id,
    title: event.title,
    description: event.description || undefined,
    location: event.location || undefined,
    start_at: event.start_time,
    end_at: event.end_time,
    all_day: event.all_day,
    color: event.color,
    type: event.event_type as EventType,
    course_id: event.course_id,
    assignment_id: null,
    recurrence_type: event.is_recurring ? 'weekly' : 'none',
    recurrence_rule: event.recurrence_pattern ? {
      frequency: event.recurrence_pattern.type === 'daily' ? 'daily' : 
                event.recurrence_pattern.type === 'weekly' ? 'weekly' : 'monthly',
      interval: event.recurrence_pattern.interval,
      byWeekDay: event.recurrence_pattern.days?.map(day => {
        const dayMap: Record<string, number> = {
          'sunday': 0, 'monday': 1, 'tuesday': 2, 'wednesday': 3,
          'thursday': 4, 'friday': 5, 'saturday': 6
        }
        return dayMap[day.toLowerCase()] || 0
      })
    } : null,
    recurrence_end_date: event.recurrence_end,
    parent_event_id: event.parent_event_id,
    created_at: event.created_at,
    updated_at: event.updated_at,
    deleted_at: null,
    course: event.course
  }
}

function CalendarContent() {
  const [courses, setCourses] = useState<Course[]>([])
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState<'view' | 'create' | 'edit'>('view')
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const [modalLoading, setModalLoading] = useState(false)

  // Load initial data
  useEffect(() => {
    Promise.all([
      getCourses(),
      getEvents()
    ]).then(([coursesData, eventsResult]) => {
      setCourses(coursesData)
      if (eventsResult.data) {
        // Transform database events to UI format
        const transformedEvents = eventsResult.data.map(transformDatabaseEvent)
        setEvents(transformedEvents)
      }
    }).finally(() => setLoading(false))
  }, [])

  // Refresh events helper
  const refreshEvents = async () => {
    const eventsResult = await getEvents()
    if (eventsResult.data) {
      const transformedEvents = eventsResult.data.map(transformDatabaseEvent)
      setEvents(transformedEvents)
    }
  }

  const handleEventCreate = async (eventData: Partial<Event>) => {
    setModalLoading(true)
    try {
      const formData = new FormData()
      formData.append('title', eventData.title || '')
      formData.append('description', eventData.description || '')
      formData.append('start_time', eventData.start_at || new Date().toISOString())
      formData.append('end_time', eventData.end_at || new Date().toISOString())
      formData.append('all_day', String(eventData.all_day || false))
      formData.append('event_type', eventData.type || 'personal')
      formData.append('color', eventData.color || '#3b82f6')
      formData.append('location', eventData.location || '')
      if (eventData.course_id) {
        formData.append('course_id', eventData.course_id)
      }
      // Handle recurring events
      const isRecurring = eventData.recurrence_type && eventData.recurrence_type !== 'none'
      formData.append('is_recurring', String(isRecurring))
      if (isRecurring && eventData.recurrence_rule) {
        const pattern = {
          type: eventData.recurrence_rule.frequency,
          interval: eventData.recurrence_rule.interval,
          days: eventData.recurrence_rule.byWeekDay?.map(day => {
            const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
            return dayNames[day]
          })
        }
        formData.append('recurrence_pattern', JSON.stringify(pattern))
      }
      if (eventData.recurrence_end_date) {
        formData.append('recurrence_end', eventData.recurrence_end_date)
      }

      const result = await createEvent(formData)
      
      if (result.error) {
        toast.error(result.error)
        throw new Error(result.error)
      } else {
        toast.success('Event created successfully')
        await refreshEvents()
      }
    } catch (error) {
      toast.error('Failed to create event')
      console.error('Error creating event:', error)
      throw error
    } finally {
      setModalLoading(false)
    }
  }

  const handleEventUpdate = async (eventData: Partial<Event>) => {
    setModalLoading(true)
    try {
      if (!eventData.id) {
        toast.error('Event ID is required')
        throw new Error('Event ID is required')
      }
      
      const formData = new FormData()
      formData.append('title', eventData.title || '')
      formData.append('description', eventData.description || '')
      formData.append('start_time', eventData.start_at || new Date().toISOString())
      formData.append('end_time', eventData.end_at || new Date().toISOString())
      formData.append('all_day', String(eventData.all_day || false))
      formData.append('event_type', eventData.type || 'personal')
      formData.append('color', eventData.color || '#3b82f6')
      formData.append('location', eventData.location || '')
      if (eventData.course_id) {
        formData.append('course_id', eventData.course_id)
      }

      const result = await updateEvent(eventData.id, formData)
      
      if (result.error) {
        toast.error(result.error)
        throw new Error(result.error)
      } else {
        toast.success('Event updated successfully')
        await refreshEvents()
      }
    } catch (error) {
      toast.error('Failed to update event')
      console.error('Error updating event:', error)
      throw error
    } finally {
      setModalLoading(false)
    }
  }

  const handleEventDelete = async (eventId: string) => {
    setModalLoading(true)
    try {
      const result = await deleteEvent(eventId)
      
      if (result.error) {
        toast.error(result.error)
        throw new Error(result.error)
      } else {
        toast.success('Event deleted successfully')
        // Remove event from state immediately for better UX
        setEvents(events.filter(e => e.id !== eventId))
      }
    } catch (error) {
      toast.error('Failed to delete event')
      console.error('Error deleting event:', error)
      throw error
    } finally {
      setModalLoading(false)
    }
  }

  // Modal handlers
  const openCreateModal = () => {
    setSelectedEvent(null) // For create mode, we don't need a selected event
    setModalMode('create')
    setModalOpen(true)
  }

  const handleEventClick = (event: Event) => {
    setSelectedEvent(event)
    setModalMode('view')
    setModalOpen(true)
  }

  const handleDateClick = (date: Date) => {
    // TODO: Use the date to pre-fill the form
    openCreateModal()
  }

  const closeModal = () => {
    setModalOpen(false)
    setSelectedEvent(null)
    setModalLoading(false)
  }

  if (loading) {
    return <CalendarSkeleton />
  }
  
  return (
    <>
      <FullCalendarComponent
        events={events}
        courses={courses}
        onEventClick={handleEventClick}
        onDateClick={handleDateClick}
        onCreateClick={openCreateModal}
      />
      
      <EventModal
        isOpen={modalOpen}
        onClose={closeModal}
        event={selectedEvent}
        courses={courses}
        mode={modalMode}
        onEventCreate={handleEventCreate}
        onEventUpdate={handleEventUpdate}
        onEventDelete={handleEventDelete}
        isLoading={modalLoading}
      />
    </>
  )
}

export default function CalendarPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Calendar className="h-8 w-8" />
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Calendar</h1>
            <p className="text-muted-foreground">
              View and manage your schedule and events
            </p>
          </div>
        </div>
      </div>
      
      <CalendarContent />
    </div>
  )
}