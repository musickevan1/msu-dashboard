'use client'

import { useActionState } from 'react'
import { createCourse, updateCourse } from '@/app/(app)/courses/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import type { Course } from '@/lib/types'
import { useEffect, useRef } from 'react'
import { toast } from 'sonner'

interface CourseFormProps {
  course?: Course
  onSuccess?: () => void
  onCancel?: () => void
}

const DAYS_OF_WEEK = [
  { value: 0, label: 'Sun' },
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
]

const DEFAULT_COLORS = [
  '#ef4444', // red
  '#f97316', // orange
  '#f59e0b', // amber
  '#eab308', // yellow
  '#84cc16', // lime
  '#22c55e', // green
  '#10b981', // emerald
  '#14b8a6', // teal
  '#06b6d4', // cyan
  '#0ea5e9', // sky
  '#3b82f6', // blue
  '#6366f1', // indigo
  '#8b5cf6', // violet
  '#a855f7', // purple
  '#d946ef', // fuchsia
  '#ec4899', // pink
  '#f43f5e', // rose
]

export function CourseForm({ course, onSuccess, onCancel }: CourseFormProps) {
  const formRef = useRef<HTMLFormElement>(null)
  const isEditing = !!course
  
  // Use the appropriate action based on whether we're editing or creating
  const action = isEditing 
    ? updateCourse.bind(null, course.id)
    : createCourse
  
  const [state, formAction] = useActionState(action, {})

  // Handle form submission result
  useEffect(() => {
    if (state.success) {
      toast.success(isEditing ? 'Course updated successfully' : 'Course created successfully')
      formRef.current?.reset()
      onSuccess?.()
    } else if (state.error) {
      toast.error(state.error)
    }
  }, [state, isEditing, onSuccess])

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="code">Course Code *</Label>
          <Input
            id="code"
            name="code"
            placeholder="CSC 365"
            defaultValue={course?.code}
            required
          />
        </div>
        
        <div>
          <Label htmlFor="name">Course Name *</Label>
          <Input
            id="name"
            name="name"
            placeholder="Database Systems"
            defaultValue={course?.name}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="semester">Semester *</Label>
          <Input
            id="semester"
            name="semester"
            placeholder="Fall 2025"
            defaultValue={course?.semester}
            required
          />
        </div>
        
        <div>
          <Label htmlFor="location">Location</Label>
          <Input
            id="location"
            name="location"
            placeholder="Building 14, Room 235"
            defaultValue={course?.location}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="start_time">Start Time</Label>
          <Input
            id="start_time"
            name="start_time"
            type="time"
            defaultValue={course?.start_time}
          />
        </div>
        
        <div>
          <Label htmlFor="end_time">End Time</Label>
          <Input
            id="end_time"
            name="end_time"
            type="time"
            defaultValue={course?.end_time}
          />
        </div>
      </div>

      <div>
        <Label>Meeting Days</Label>
        <div className="flex gap-3 mt-2">
          {DAYS_OF_WEEK.map((day) => (
            <div key={day.value} className="flex items-center space-x-1">
              <Checkbox
                id={`day-${day.value}`}
                name="meeting_days"
                value={day.value}
                defaultChecked={course?.meeting_days?.includes(day.value)}
              />
              <Label
                htmlFor={`day-${day.value}`}
                className="text-sm font-normal cursor-pointer"
              >
                {day.label}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <div>
        <Label htmlFor="color">Color</Label>
        <div className="flex items-center gap-2 mt-2">
          <Input
            id="color"
            name="color"
            type="color"
            className="w-20 h-10"
            defaultValue={course?.color || '#3b82f6'}
          />
          <div className="flex gap-1">
            {DEFAULT_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                className="w-6 h-6 rounded border border-gray-300"
                style={{ backgroundColor: color }}
                onClick={() => {
                  const input = document.getElementById('color') as HTMLInputElement
                  if (input) input.value = color
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="border-t pt-4">
        <h3 className="font-medium mb-3">Professor Information (Optional)</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="professor_name">Name</Label>
            <Input
              id="professor_name"
              name="professor_name"
              placeholder="Dr. Smith"
              defaultValue={course?.professor?.name}
            />
          </div>
          
          <div>
            <Label htmlFor="professor_email">Email</Label>
            <Input
              id="professor_email"
              name="professor_email"
              type="email"
              placeholder="smith@university.edu"
              defaultValue={course?.professor?.email}
            />
          </div>
          
          <div>
            <Label htmlFor="professor_office">Office</Label>
            <Input
              id="professor_office"
              name="professor_office"
              placeholder="Building 14, Room 301"
              defaultValue={course?.professor?.office}
            />
          </div>
          
          <div>
            <Label htmlFor="professor_office_hours">Office Hours</Label>
            <Input
              id="professor_office_hours"
              name="professor_office_hours"
              placeholder="MWF 2-3pm"
              defaultValue={course?.professor?.office_hours}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit">
          {isEditing ? 'Update Course' : 'Create Course'}
        </Button>
      </div>
    </form>
  )
}