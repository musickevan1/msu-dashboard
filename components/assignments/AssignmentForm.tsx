'use client'

import { useActionState } from 'react'
import { createAssignment, updateAssignment } from '@/app/(app)/assignments/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { Assignment, Course } from '@/lib/types'
import { useEffect, useRef } from 'react'
import { toast } from 'sonner'

interface AssignmentFormProps {
  assignment?: Assignment
  courses: Course[]
  onSuccess?: () => void
  onCancel?: () => void
}

const ASSIGNMENT_TYPES = [
  { value: 'homework', label: 'Homework' },
  { value: 'project', label: 'Project' },
  { value: 'exam', label: 'Exam' },
  { value: 'quiz', label: 'Quiz' },
  { value: 'reading', label: 'Reading' },
]

const PRIORITY_LEVELS = [
  { value: 'low', label: 'Low', color: 'text-blue-600' },
  { value: 'medium', label: 'Medium', color: 'text-yellow-600' },
  { value: 'high', label: 'High', color: 'text-red-600' },
]

const STATUS_OPTIONS = [
  { value: 'not_started', label: 'Not Started', color: 'text-gray-600' },
  { value: 'in_progress', label: 'In Progress', color: 'text-blue-600' },
  { value: 'done', label: 'Done', color: 'text-green-600' },
]

export function AssignmentForm({ assignment, courses, onSuccess, onCancel }: AssignmentFormProps) {
  const formRef = useRef<HTMLFormElement>(null)
  const isEditing = !!assignment
  
  // Use the appropriate action based on whether we're editing or creating
  const action = isEditing 
    ? updateAssignment.bind(null, assignment.id)
    : createAssignment
  
  const [state, formAction] = useActionState(action, {})

  // Handle form submission result
  useEffect(() => {
    if (state.success) {
      toast.success(isEditing ? 'Assignment updated successfully' : 'Assignment created successfully')
      formRef.current?.reset()
      onSuccess?.()
    } else if (state.error) {
      toast.error(state.error)
    }
  }, [state, isEditing, onSuccess])

  // Format datetime for input
  const formatDateTimeLocal = (dateString?: string) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    // Format as YYYY-MM-DDTHH:mm
    return date.toISOString().slice(0, 16)
  }

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <div>
        <Label htmlFor="title">Title *</Label>
        <Input
          id="title"
          name="title"
          placeholder="Assignment title"
          defaultValue={assignment?.title}
          required
        />
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          placeholder="Assignment details and requirements..."
          rows={3}
          defaultValue={assignment?.description}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="course_id">Course</Label>
          <Select name="course_id" defaultValue={assignment?.course_id || ''}>
            <SelectTrigger>
              <SelectValue placeholder="Select a course (optional)" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">No course</SelectItem>
              {courses.map((course) => (
                <SelectItem key={course.id} value={course.id}>
                  <div className="flex items-center gap-2">
                    <span 
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: course.color }}
                    />
                    {course.code} - {course.name}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="type">Type *</Label>
          <Select name="type" defaultValue={assignment?.type || 'homework'} required>
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              {ASSIGNMENT_TYPES.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="due_at">Due Date & Time *</Label>
          <Input
            id="due_at"
            name="due_at"
            type="datetime-local"
            defaultValue={formatDateTimeLocal(assignment?.due_at)}
            required
          />
        </div>

        <div>
          <Label htmlFor="weight">Weight (% of grade)</Label>
          <Input
            id="weight"
            name="weight"
            type="number"
            min="0"
            max="100"
            step="0.1"
            placeholder="e.g., 10"
            defaultValue={assignment?.weight}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="priority">Priority</Label>
          <Select name="priority" defaultValue={assignment?.priority || 'medium'}>
            <SelectTrigger>
              <SelectValue placeholder="Select priority" />
            </SelectTrigger>
            <SelectContent>
              {PRIORITY_LEVELS.map((priority) => (
                <SelectItem key={priority.value} value={priority.value}>
                  <span className={priority.color}>{priority.label}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isEditing && (
          <div>
            <Label htmlFor="status">Status</Label>
            <Select name="status" defaultValue={assignment?.status || 'not_started'}>
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((status) => (
                  <SelectItem key={status.value} value={status.value}>
                    <span className={status.color}>{status.label}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <div>
        <Label htmlFor="tags">Tags (comma-separated)</Label>
        <Input
          id="tags"
          name="tags"
          placeholder="e.g., midterm, group-work, presentation"
          defaultValue={assignment?.tags?.join(', ')}
        />
      </div>

      <div>
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          name="notes"
          placeholder="Additional notes or reminders..."
          rows={2}
          defaultValue={assignment?.notes}
        />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit">
          {isEditing ? 'Update Assignment' : 'Create Assignment'}
        </Button>
      </div>
    </form>
  )
}