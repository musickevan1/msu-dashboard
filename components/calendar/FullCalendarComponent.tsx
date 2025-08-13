'use client'

import { useState, useRef, useCallback } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import listPlugin from '@fullcalendar/list'
import { EventClickArg, DateSelectArg, EventDropArg } from '@fullcalendar/core'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { Event, Course } from '@/lib/types'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'

interface FullCalendarComponentProps {
  events: Event[]
  courses: Course[]
  onEventCreate?: (event: Partial<Event>) => void
  onEventUpdate?: (event: Event) => void
  onEventDelete?: (eventId: string) => void
  onEventClick?: (event: Event) => void
  onDateClick?: (date: Date) => void
  onCreateClick?: () => void
}

export function FullCalendarComponent({
  events,
  onEventUpdate,
  onEventDelete,
  onEventClick,
  onDateClick,
  onCreateClick
}: FullCalendarComponentProps) {
  const calendarRef = useRef<FullCalendar>(null)
  const [currentView, setCurrentView] = useState('dayGridMonth')
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const [isEventFormOpen, setIsEventFormOpen] = useState(false)
  const [isEventDetailsOpen, setIsEventDetailsOpen] = useState(false)

  // Convert our events to FullCalendar format
  const calendarEvents = events.map(event => ({
    id: event.id,
    title: event.title,
    start: event.start_at,
    end: event.end_at,
    allDay: event.all_day,
    backgroundColor: event.color,
    borderColor: event.color,
    textColor: getContrastColor(event.color),
    extendedProps: {
      originalEvent: event, // Store the full event object
      description: event.description,
      location: event.location,
      type: event.type,
      course: event.course,
      assignment: event.assignment,
      recurrence_type: event.recurrence_type
    }
  }))

  // Get contrasting text color for event background
  function getContrastColor(hexColor: string): string {
    const r = parseInt(hexColor.slice(1, 3), 16)
    const g = parseInt(hexColor.slice(3, 5), 16)
    const b = parseInt(hexColor.slice(5, 7), 16)
    const brightness = (r * 299 + g * 587 + b * 114) / 1000
    return brightness > 128 ? '#000000' : '#ffffff'
  }

  // Handle event click
  const handleEventClick = useCallback((clickInfo: EventClickArg) => {
    const originalEvent = clickInfo.event.extendedProps.originalEvent as Event
    if (onEventClick) {
      onEventClick(originalEvent)
    } else {
      // Fallback to old behavior
      setSelectedEvent(originalEvent)
      setIsEventDetailsOpen(true)
    }
  }, [onEventClick])

  // Handle date selection (for creating new events)
  const handleDateSelect = useCallback((selectInfo: DateSelectArg) => {
    if (onDateClick) {
      onDateClick(selectInfo.start)
    } else {
      // Fallback to old behavior
      console.log('Date selected:', selectInfo)
      setSelectedEvent(null)
      setIsEventFormOpen(true)
    }
  }, [onDateClick])

  // Handle event drag and drop
  const handleEventDrop = useCallback((dropInfo: EventDropArg) => {
    const originalEvent = dropInfo.event.extendedProps.originalEvent as Event
    const updatedEvent: Event = {
      ...originalEvent,
      start_at: dropInfo.event.start?.toISOString() || originalEvent.start_at,
      end_at: dropInfo.event.end?.toISOString() || originalEvent.end_at,
    }
    onEventUpdate?.(updatedEvent)
  }, [onEventUpdate])

  // Handle event resize (placeholder for T05)
  const handleEventResize = useCallback((resizeInfo: { event: { start: Date | null; end: Date | null } }) => {
    console.log('Event resized:', resizeInfo)
    // TODO: Implement in T05
  }, [])

  // Navigation functions
  const goToPrev = () => calendarRef.current?.getApi().prev()
  const goToNext = () => calendarRef.current?.getApi().next()
  const goToToday = () => calendarRef.current?.getApi().today()

  const changeView = (view: string) => {
    calendarRef.current?.getApi().changeView(view)
    setCurrentView(view)
  }

  const getCurrentTitle = () => {
    return calendarRef.current?.getApi().view.title || ''
  }



  const handleEventEdit = () => {
    setIsEventDetailsOpen(false)
    setIsEventFormOpen(true)
  }

  const handleEventDelete = () => {
    if (selectedEvent) {
      onEventDelete?.(selectedEvent.id)
      setIsEventDetailsOpen(false)
      setSelectedEvent(null)
    }
  }

  return (
    <div className="space-y-4">
      {/* Calendar Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={goToPrev}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" onClick={goToToday}>
              Today
            </Button>
            <Button variant="outline" size="icon" onClick={goToNext}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          
          <h2 className="text-xl font-semibold">
            {getCurrentTitle()}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {/* View Switcher */}
          <div className="flex items-center border rounded-lg">
            <Button
              variant={currentView === 'dayGridMonth' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => changeView('dayGridMonth')}
              className="rounded-r-none"
            >
              Month
            </Button>
            <Button
              variant={currentView === 'timeGridWeek' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => changeView('timeGridWeek')}
              className="rounded-none border-x"
            >
              Week
            </Button>
            <Button
              variant={currentView === 'timeGridDay' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => changeView('timeGridDay')}
              className="rounded-none border-r"
            >
              Day
            </Button>
            <Button
              variant={currentView === 'listWeek' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => changeView('listWeek')}
              className="rounded-l-none"
            >
              List
            </Button>
          </div>

          {/* Add Event Button */}
          <Button onClick={() => {
            if (onCreateClick) {
              onCreateClick()
            } else {
              // Fallback to old behavior
              setSelectedEvent(null)
              setIsEventFormOpen(true)
            }
          }}>
            <Plus className="mr-2 h-4 w-4" />
            Add Event
          </Button>
        </div>
      </div>

      {/* Calendar */}
      <div className="bg-white rounded-lg border">
        <FullCalendar
          ref={calendarRef}
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin]}
          initialView="dayGridMonth"
          headerToolbar={false} // We're using custom header
          events={calendarEvents}
          selectable={true}
          selectMirror={true}
          editable={true}
          eventResizableFromStart={true}
          dayMaxEvents={3}
          weekends={true}
          height="auto"
          eventClick={handleEventClick}
          select={handleDateSelect}
          eventDrop={handleEventDrop}
          eventResize={handleEventResize}
          eventContent={(eventInfo) => (
            <div className="p-1 text-xs">
              <div className="font-medium truncate">
                {eventInfo.event.title}
              </div>
              {eventInfo.event.extendedProps.location && (
                <div className="text-xs opacity-75 truncate">
                  📍 {eventInfo.event.extendedProps.location}
                </div>
              )}
            </div>
          )}
          dayCellClassNames="hover:bg-gray-50"
          eventClassNames="cursor-pointer hover:opacity-80 transition-opacity"
        />
      </div>

      {/* Event Form Dialog */}
      <Dialog open={isEventFormOpen} onOpenChange={setIsEventFormOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedEvent ? 'Edit Event' : 'Create New Event'}
            </DialogTitle>
          </DialogHeader>
          <div className="p-4">
            <p>Event Form Component - Coming Soon</p>
            <Button onClick={() => setIsEventFormOpen(false)}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Event Details Dialog */}
      <Dialog open={isEventDetailsOpen} onOpenChange={setIsEventDetailsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Event Details</DialogTitle>
          </DialogHeader>
          {selectedEvent && (
            <div className="p-4">
              <h3 className="font-semibold">{selectedEvent.title}</h3>
              <p className="text-sm text-muted-foreground">{selectedEvent.description}</p>
              <div className="flex gap-2 mt-4">
                <Button onClick={handleEventEdit}>Edit</Button>
                <Button variant="destructive" onClick={handleEventDelete}>Delete</Button>
                <Button variant="outline" onClick={() => setIsEventDetailsOpen(false)}>Close</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}