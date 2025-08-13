'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { TaskForm } from './TaskForm'
import { deleteTask, toggleTaskComplete } from '@/app/(app)/tasks/actions'
import type { Task, Course } from '@/lib/types'
import { 
  MoreVertical, 
  Edit, 
  Trash, 
  Clock,
  CheckCircle2,
  Circle,
  AlertCircle,
  ListTodo
} from 'lucide-react'
import { toast } from 'sonner'
import { format, formatDistanceToNow, isPast, isToday, isTomorrow } from 'date-fns'

interface TaskListProps {
  tasks: (Task & { course?: Course })[]
  courses: Course[]
  showCompleted?: boolean
}

const PRIORITY_COLORS = {
  low: 'text-blue-600 bg-blue-50 border-blue-200',
  medium: 'text-yellow-600 bg-yellow-50 border-yellow-200',
  high: 'text-red-600 bg-red-50 border-red-200',
}

const PRIORITY_ICONS = {
  low: Circle,
  medium: AlertCircle,
  high: AlertCircle,
}

export function TaskList({ tasks, courses, showCompleted = false }: TaskListProps) {
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = async (task: Task) => {
    if (!confirm(`Are you sure you want to delete "${task.title}"? This action cannot be undone.`)) {
      return
    }

    setDeletingId(task.id)
    try {
      const result = await deleteTask(task.id)
      if (result.success) {
        toast.success('Task deleted successfully')
      } else {
        toast.error(result.error || 'Failed to delete task')
      }
    } catch {
      toast.error('Failed to delete task')
    } finally {
      setDeletingId(null)
    }
  }

  const handleToggleComplete = async (task: Task) => {
    try {
      const result = await toggleTaskComplete(task.id)
      if (result.success) {
        const isCompleted = !!(result.data as { completed_at?: string })?.completed_at
        toast.success(isCompleted ? 'Task completed!' : 'Task marked as incomplete')
      } else {
        toast.error(result.error || 'Failed to update task')
      }
    } catch {
      toast.error('Failed to update task')
    }
  }

  const formatDueDate = (dateString: string | null | undefined) => {
    if (!dateString) return null
    
    const date = new Date(dateString)
    
    if (isToday(date)) {
      return `Today at ${format(date, 'h:mm a')}`
    }
    
    if (isTomorrow(date)) {
      return `Tomorrow at ${format(date, 'h:mm a')}`
    }
    
    if (isPast(date)) {
      return `Overdue (${formatDistanceToNow(date, { addSuffix: true })})`
    }
    
    return format(date, 'MMM d, yyyy at h:mm a')
  }

  const getDueDateColor = (dateString: string | null | undefined, isCompleted: boolean) => {
    if (!dateString || isCompleted) return 'text-muted-foreground'
    
    const date = new Date(dateString)
    if (isPast(date)) return 'text-red-600 font-semibold'
    if (isToday(date)) return 'text-orange-600 font-semibold'
    if (isTomorrow(date)) return 'text-yellow-600'
    
    return 'text-muted-foreground'
  }

  // Filter tasks based on showCompleted
  const filteredTasks = tasks.filter(task => {
    const isCompleted = !!task.completed_at
    return showCompleted ? isCompleted : !isCompleted
  })

  if (filteredTasks.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <ListTodo className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">
            {showCompleted ? 'No completed tasks' : 'No tasks yet'}
          </h3>
          <p className="text-sm text-muted-foreground text-center">
            {showCompleted 
              ? 'Complete some tasks to see them here.'
              : 'Create your first task to get started.'}
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <div className="space-y-2">
        {filteredTasks.map((task) => {
          const PriorityIcon = PRIORITY_ICONS[task.priority]
          const isCompleted = !!task.completed_at
          const isOverdue = task.due_at && !isCompleted && isPast(new Date(task.due_at))
          
          return (
            <Card 
              key={task.id} 
              className={`transition-all ${
                isCompleted ? 'opacity-75' : ''
              } ${isOverdue ? 'border-red-200 bg-red-50/50' : ''}`}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Checkbox
                    checked={isCompleted}
                    onCheckedChange={() => handleToggleComplete(task)}
                    className="mt-0.5"
                  />
                  
                  <div className="flex-1 space-y-1">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className={`font-medium ${
                          isCompleted ? 'line-through text-muted-foreground' : ''
                        }`}>
                          {task.title}
                        </h3>
                        
                        {task.notes && (
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                            {task.notes}
                          </p>
                        )}
                      </div>
                      
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 -mr-2"
                            disabled={deletingId === task.id}
                          >
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setEditingTask(task)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => handleDelete(task)}
                            className="text-destructive"
                          >
                            <Trash className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm">
                      {task.due_at && (
                        <div className={`flex items-center gap-1 ${getDueDateColor(task.due_at, isCompleted)}`}>
                          {isOverdue && !isCompleted && (
                            <AlertCircle className="h-3 w-3" />
                          )}
                          <Clock className="h-3 w-3" />
                          <span>{formatDueDate(task.due_at)}</span>
                        </div>
                      )}
                      
                      {task.course && (
                        <div className="flex items-center gap-1">
                          <span 
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: task.course.color }}
                          />
                          <span className="text-muted-foreground">
                            {task.course.code}
                          </span>
                        </div>
                      )}
                      
                      <Badge 
                        variant="outline"
                        className={`text-xs ${PRIORITY_COLORS[task.priority]}`}
                      >
                        <PriorityIcon className="h-3 w-3 mr-1" />
                        {task.priority}
                      </Badge>
                      
                      {isCompleted && (
                        <Badge variant="outline" className="text-xs text-green-600">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Completed
                        </Badge>
                      )}
                      
                      {task.tags && task.tags.length > 0 && (
                        <>
                          {task.tags.map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {editingTask && (
        <Dialog open={!!editingTask} onOpenChange={() => setEditingTask(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Task</DialogTitle>
            </DialogHeader>
            <TaskForm
              task={editingTask}
              courses={courses}
              onSuccess={() => setEditingTask(null)}
              onCancel={() => setEditingTask(null)}
            />
          </DialogContent>
        </Dialog>
      )}
    </>
  )
}