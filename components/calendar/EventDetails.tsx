'use client'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
// Simple separator component
const Separator = () => <div className="border-t border-border" />
import { 
  Calendar, 
  Clock, 
  MapPin, 
  BookOpen, 
  Repeat, 
  Edit, 
  Trash2, 
  User,
  Palette
} from 'lucide-react'
import { format, formatDistanceToNow } from 'date-fns'
import type { Event } from '@/lib/types'

interface EventDetailsProps {
  event: Event
  onEdit?: () => void
  onDelete?: () => void
  onClose?: () => void
  canEdit?: boolean
  canDelete?: boolean
}

const EVENT_TYPE_LABELS = {
  personal: 'Personal',
  class: 'Class',
  assignment: 'Assignment',
  exam: 'Exam',
  study: 'Study Session',
} as const

const RECURRENCE_LABELS = {
  none: 'Does not repeat',
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly',
  yearly: 'Yearly',
} as const

export function EventDetails({ 
  event, 
  onEdit, 
  onDelete, 
  onClose, 
  canEdit = true, 
  canDelete = true 
}: EventDetailsProps) {
  const startDate = new Date(event.start_at)
  const endDate = new Date(event.end_at)
  const now = new Date()
  
  const isUpcoming = startDate > now
  const isOngoing = startDate <= now && endDate > now

  const getEventStatus = () => {
    if (isOngoing) return { label: 'Ongoing', color: 'bg-green-500' }
    if (isUpcoming) return { label: 'Upcoming', color: 'bg-blue-500' }
    return { label: 'Past', color: 'bg-gray-500' }
  }

  const status = getEventStatus()

  return (
    <Card className="w-full max-w-lg">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <CardTitle className="flex items-start gap-3">
              <div 
                className="w-4 h-4 rounded-full mt-1 flex-shrink-0" 
                style={{ backgroundColor: event.color }}
              />
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold leading-tight break-words">
                  {event.title}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary" className="text-xs">
                    {EVENT_TYPE_LABELS[event.type as keyof typeof EVENT_TYPE_LABELS] || event.type}
                  </Badge>
                  <div className={`w-2 h-2 rounded-full ${status.color}`} />
                  <span className="text-xs text-muted-foreground">{status.label}</span>
                </div>
              </div>
            </CardTitle>
          </div>
          
          {/* Action Buttons */}
          <div className="flex items-center gap-1 ml-2">
            {canEdit && onEdit && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onEdit}
                className="h-8 w-8 p-0"
              >
                <Edit className="h-4 w-4" />
              </Button>
            )}
            {canDelete && onDelete && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onDelete}
                className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Description */}
        {event.description && (
          <div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {event.description}
            </p>
          </div>
        )}

        <Separator />

        {/* Event Details */}
        <div className="space-y-3">
          {/* Date and Time */}
          <div className="flex items-start gap-3">
            <Calendar className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium">
                {format(startDate, 'EEEE, MMMM d, yyyy')}
              </div>
              {!event.all_day && (
                <div className="text-sm text-muted-foreground">
                  {format(startDate, 'h:mm a')} - {format(endDate, 'h:mm a')}
                  {startDate.toDateString() !== endDate.toDateString() && (
                    <span className="ml-1">
                      (ends {format(endDate, 'MMM d')})
                    </span>
                  )}
                </div>
              )}
              {event.all_day && (
                <div className="text-sm text-muted-foreground">All day</div>
              )}
              
              {/* Time until event */}
              {isUpcoming && (
                <div className="text-xs text-blue-600 mt-1">
                  <Clock className="h-3 w-3 inline mr-1" />
                  {formatDistanceToNow(startDate, { addSuffix: true })}
                </div>
              )}
            </div>
          </div>

          {/* Location */}
          {event.location && (
            <div className="flex items-start gap-3">
              <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
              <div className="text-sm break-words">{event.location}</div>
            </div>
          )}

          {/* Course */}
          {event.course && (
            <div className="flex items-start gap-3">
              <BookOpen className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
              <div className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: event.course.color }}
                />
                <span className="text-sm">
                  {event.course.code} - {event.course.name}
                </span>
              </div>
            </div>
          )}

          {/* Recurrence */}
          {event.recurrence_type && event.recurrence_type !== 'none' && (
            <div className="flex items-start gap-3">
              <Repeat className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
              <div className="text-sm">
                {RECURRENCE_LABELS[event.recurrence_type as keyof typeof RECURRENCE_LABELS] || event.recurrence_type}
                {event.recurrence_end_date && (
                  <span className="text-muted-foreground ml-1">
                    until {format(new Date(event.recurrence_end_date), 'MMM d, yyyy')}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Color */}
          <div className="flex items-start gap-3">
            <Palette className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
            <div className="flex items-center gap-2">
              <div 
                className="w-4 h-4 rounded border" 
                style={{ backgroundColor: event.color }}
              />
              <span className="text-sm text-muted-foreground">{event.color}</span>
            </div>
          </div>
        </div>

        <Separator />

        {/* Metadata */}
        <div className="space-y-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <User className="h-3 w-3" />
            <span>Created {format(new Date(event.created_at), 'MMM d, yyyy')}</span>
          </div>
          {event.updated_at !== event.created_at && (
            <div className="flex items-center gap-2">
              <Edit className="h-3 w-3" />
              <span>Updated {format(new Date(event.updated_at), 'MMM d, yyyy')}</span>
            </div>
          )}
          {event.parent_event_id && (
            <div className="flex items-center gap-2">
              <Repeat className="h-3 w-3" />
              <span>Part of recurring series</span>
            </div>
          )}
        </div>

        {/* Actions */}
        {(canEdit || canDelete || onClose) && (
          <>
            <Separator />
            <div className="flex justify-end gap-2">
              {onClose && (
                <Button variant="outline" size="sm" onClick={onClose}>
                  Close
                </Button>
              )}
              {canEdit && onEdit && (
                <Button variant="outline" size="sm" onClick={onEdit}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </Button>
              )}
              {canDelete && onDelete && (
                <Button 
                  variant="destructive" 
                  size="sm" 
                  onClick={onDelete}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}