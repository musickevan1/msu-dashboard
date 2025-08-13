'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Calendar, Clock, MapPin, Repeat, Palette, BookOpen } from 'lucide-react'
import { format } from 'date-fns'
import type { Event, Course, EventType, RecurrenceType } from '@/lib/types'

interface EventFormProps {
  event?: Partial<Event>
  courses: Course[]
  onSubmit: (eventData: Partial<Event>) => Promise<void>
  onCancel: () => void
  isLoading?: boolean
  mode: 'create' | 'edit'
}

const EVENT_TYPES = [
  { value: 'personal', label: 'Personal', color: '#6b7280' },
  { value: 'class', label: 'Class', color: '#3b82f6' },
  { value: 'assignment', label: 'Assignment', color: '#f59e0b' },
  { value: 'exam', label: 'Exam', color: '#ef4444' },
  { value: 'study', label: 'Study Session', color: '#10b981' },
]

const EVENT_COLORS = [
  '#3b82f6', // Blue
  '#10b981', // Green
  '#f59e0b', // Yellow
  '#ef4444', // Red
  '#8b5cf6', // Purple
  '#06b6d4', // Cyan
  '#f97316', // Orange
  '#84cc16', // Lime
  '#ec4899', // Pink
  '#6b7280', // Gray
]

const RECURRENCE_OPTIONS = [
  { value: 'none', label: 'Does not repeat' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
]

export function EventForm({ 
  event, 
  courses, 
  onSubmit, 
  onCancel, 
  isLoading = false, 
  mode 
}: EventFormProps) {
  const [formData, setFormData] = useState<Partial<Event>>({
    title: '',
    description: '',
    location: '',
    start_at: new Date().toISOString().slice(0, 16),
    end_at: new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 16), // 1 hour later
    all_day: false,
    type: 'personal',
    color: '#3b82f6',
    course_id: null,
    recurrence_type: 'none'
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  // Update form when event prop changes
  useEffect(() => {
    if (event) {
      const baseData = {
        title: '',
        description: '',
        location: '',
        all_day: false,
        type: 'personal',
        color: '#3b82f6',
        course_id: null,
        recurrence_type: 'none',
        ...event,
      }
      
      // Convert datetime strings for input fields
      const formattedData: Partial<Event> = {
        ...baseData,
        type: baseData.type as EventType,
        recurrence_type: baseData.recurrence_type as RecurrenceType,
        start_at: event.start_at ? new Date(event.start_at).toISOString().slice(0, 16) : new Date().toISOString().slice(0, 16),
        end_at: event.end_at ? new Date(event.end_at).toISOString().slice(0, 16) : new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 16),
      }
      
      setFormData(formattedData)
    }
  }, [event])

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.title?.trim()) {
      newErrors.title = 'Title is required'
    }

    if (!formData.start_at) {
      newErrors.start_at = 'Start time is required'
    }

    if (!formData.end_at) {
      newErrors.end_at = 'End time is required'
    }

    if (formData.start_at && formData.end_at) {
      const startTime = new Date(formData.start_at)
      const endTime = new Date(formData.end_at)
      
      if (endTime <= startTime) {
        newErrors.end_at = 'End time must be after start time'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    // Convert datetime-local strings back to ISO strings
    const submitData = {
      ...formData,
      start_at: formData.start_at ? new Date(formData.start_at).toISOString() : undefined,
      end_at: formData.end_at ? new Date(formData.end_at).toISOString() : undefined,
    }

    await onSubmit(submitData)
  }

  const handleInputChange = (field: keyof Event, value: unknown) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const selectedCourse = courses.find(c => c.id === formData.course_id)
  const selectedEventType = EVENT_TYPES.find(t => t.value === formData.type)

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          {mode === 'create' ? 'Create Event' : 'Edit Event'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              value={formData.title || ''}
              onChange={(e) => handleInputChange('title', e.target.value)}
              placeholder="Event title"
              className={errors.title ? 'border-red-500' : ''}
            />
            {errors.title && (
              <p className="text-sm text-red-500">{errors.title}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description || ''}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Event description (optional)"
              rows={3}
            />
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="start_at" className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Start Time *
              </Label>
              <Input
                id="start_at"
                type="datetime-local"
                value={formData.start_at || ''}
                onChange={(e) => handleInputChange('start_at', e.target.value)}
                className={errors.start_at ? 'border-red-500' : ''}
              />
              {errors.start_at && (
                <p className="text-sm text-red-500">{errors.start_at}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="end_at">End Time *</Label>
              <Input
                id="end_at"
                type="datetime-local"
                value={formData.end_at || ''}
                onChange={(e) => handleInputChange('end_at', e.target.value)}
                className={errors.end_at ? 'border-red-500' : ''}
              />
              {errors.end_at && (
                <p className="text-sm text-red-500">{errors.end_at}</p>
              )}
            </div>
          </div>

          {/* All Day Toggle */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="all_day"
              checked={formData.all_day || false}
              onCheckedChange={(checked) => handleInputChange('all_day', checked)}
            />
            <Label htmlFor="all_day">All day event</Label>
          </div>

          {/* Location */}
          <div className="space-y-2">
            <Label htmlFor="location" className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Location
            </Label>
            <Input
              id="location"
              value={formData.location || ''}
              onChange={(e) => handleInputChange('location', e.target.value)}
              placeholder="Event location (optional)"
            />
          </div>

          {/* Event Type */}
          <div className="space-y-2">
            <Label>Event Type</Label>
            <Select
              value={formData.type || 'personal'}
              onValueChange={(value) => handleInputChange('type', value)}
            >
              <SelectTrigger>
                <SelectValue>
                  {selectedEventType && (
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: selectedEventType.color }}
                      />
                      {selectedEventType.label}
                    </div>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {EVENT_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: type.color }}
                      />
                      {type.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Course Association */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Course (Optional)
            </Label>
            <Select
              value={formData.course_id || 'none'}
              onValueChange={(value) => handleInputChange('course_id', value === 'none' ? null : value)}
            >
              <SelectTrigger>
                <SelectValue>
                  {selectedCourse ? (
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: selectedCourse.color }}
                      />
                      {selectedCourse.code} - {selectedCourse.name}
                    </div>
                  ) : (
                    'No course selected'
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No course</SelectItem>
                {courses.map((course) => (
                  <SelectItem key={course.id} value={course.id}>
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: course.color }}
                      />
                      {course.code} - {course.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Color Picker */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Palette className="h-4 w-4" />
              Color
            </Label>
            <div className="flex flex-wrap gap-2">
              {EVENT_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={`w-8 h-8 rounded-full border-2 transition-all ${
                    formData.color === color 
                      ? 'border-gray-900 scale-110' 
                      : 'border-gray-300 hover:scale-105'
                  }`}
                  style={{ backgroundColor: color }}
                  onClick={() => handleInputChange('color', color)}
                  title={color}
                />
              ))}
            </div>
          </div>

          {/* Recurrence */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Repeat className="h-4 w-4" />
              Repeat
            </Label>
            <Select
              value={formData.recurrence_type || 'none'}
              onValueChange={(value) => handleInputChange('recurrence_type', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {RECURRENCE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Preview */}
          {formData.title && (
            <div className="space-y-2">
              <Label>Preview</Label>
              <div className="p-3 border rounded-lg bg-muted/50">
                <div className="flex items-start gap-3">
                  <div 
                    className="w-4 h-4 rounded-full mt-0.5 flex-shrink-0" 
                    style={{ backgroundColor: formData.color }}
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium truncate">{formData.title}</h4>
                    {formData.description && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {formData.description}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-2 mt-2">
                      {formData.start_at && (
                        <Badge variant="outline" className="text-xs">
                          <Clock className="h-3 w-3 mr-1" />
                          {format(new Date(formData.start_at), 'MMM d, h:mm a')}
                        </Badge>
                      )}
                      {formData.location && (
                        <Badge variant="outline" className="text-xs">
                          <MapPin className="h-3 w-3 mr-1" />
                          {formData.location}
                        </Badge>
                      )}
                      {selectedCourse && (
                        <Badge variant="outline" className="text-xs">
                          <BookOpen className="h-3 w-3 mr-1" />
                          {selectedCourse.code}
                        </Badge>
                      )}
                      {formData.recurrence_type && formData.recurrence_type !== 'none' && (
                        <Badge variant="outline" className="text-xs">
                          <Repeat className="h-3 w-3 mr-1" />
                          {RECURRENCE_OPTIONS.find(o => o.value === formData.recurrence_type)?.label}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? 'Saving...' : mode === 'create' ? 'Create Event' : 'Update Event'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}