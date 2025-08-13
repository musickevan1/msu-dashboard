'use client'

import { useActionState } from 'react'
import { createTask, updateTask } from '@/app/(app)/tasks/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { Task, Course } from '@/lib/types'
import { useEffect, useRef } from 'react'
import { toast } from 'sonner'

interface TaskFormProps {
  task?: Task
  courses: Course[]
  onSuccess?: () => void
  onCancel?: () => void
}

const PRIORITY_LEVELS = [
  { value: 'low', label: 'Low', color: 'text-blue-600' },
  { value: 'medium', label: 'Medium', color: 'text-yellow-600' },
  { value: 'high', label: 'High', color: 'text-red-600' },
]

export function TaskForm({ task, courses, onSuccess, onCancel }: TaskFormProps) {
  const formRef = useRef<HTMLFormElement>(null)
  const isEditing = !!task
  
  // Use the appropriate action based on whether we're editing or creating
  const action = isEditing 
    ? updateTask.bind(null, task.id)
    : createTask
  
  const [state, formAction] = useActionState(action, {})

  // Handle form submission result
  useEffect(() => {
    if (state.success) {
      toast.success(isEditing ? 'Task updated successfully' : 'Task created successfully')
      formRef.current?.reset()
      onSuccess?.()
    } else if (state.error) {
      toast.error(state.error)
    }
  }, [state, isEditing, onSuccess])

  // Format datetime for input
  const formatDateTimeLocal = (dateString?: string | null) => {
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
          placeholder="Task title"
          defaultValue={task?.title}
          required
        />
      </div>

      <div>
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          name="notes"
          placeholder="Additional details or notes..."
          rows={3}
          defaultValue={task?.notes}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="course_id">Course (Optional)</Label>
          <Select name="course_id" defaultValue={task?.course_id || ''}>
            <SelectTrigger>
              <SelectValue placeholder="Select a course" />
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
          <Label htmlFor="priority">Priority</Label>
          <Select name="priority" defaultValue={task?.priority || 'medium'}>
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
      </div>

      <div>
        <Label htmlFor="due_at">Due Date & Time (Optional)</Label>
        <Input
          id="due_at"
          name="due_at"
          type="datetime-local"
          defaultValue={formatDateTimeLocal(task?.due_at)}
        />
      </div>

      <div>
        <Label htmlFor="tags">Tags (comma-separated)</Label>
        <Input
          id="tags"
          name="tags"
          placeholder="e.g., urgent, review, follow-up"
          defaultValue={task?.tags?.join(', ')}
        />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit">
          {isEditing ? 'Update Task' : 'Create Task'}
        </Button>
      </div>
    </form>
  )
}