'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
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
import { AssignmentForm } from './AssignmentForm'
import { deleteAssignment, toggleAssignmentStatus } from '@/app/(app)/assignments/actions'
import type { Assignment, Course } from '@/lib/types'
import { 
  MoreVertical, 
  Edit, 
  Trash, 
  Clock,
  AlertCircle,
  CheckCircle2,
  Circle,
  ArrowRight,
  BookOpen,
  FileText,
  GraduationCap,
  ClipboardCheck,
  BookOpenCheck
} from 'lucide-react'
import { toast } from 'sonner'
import { format, formatDistanceToNow, isPast, isToday, isTomorrow } from 'date-fns'

interface AssignmentListProps {
  assignments: (Assignment & { course?: Course })[]
  courses: Course[]
}

const TYPE_ICONS = {
  homework: FileText,
  project: BookOpen,
  exam: GraduationCap,
  quiz: ClipboardCheck,
  reading: BookOpenCheck,
}

const STATUS_ICONS = {
  not_started: Circle,
  in_progress: ArrowRight,
  done: CheckCircle2,
}

const PRIORITY_COLORS = {
  low: 'text-blue-600 bg-blue-50 border-blue-200',
  medium: 'text-yellow-600 bg-yellow-50 border-yellow-200',
  high: 'text-red-600 bg-red-50 border-red-200',
}

export function AssignmentList({ assignments, courses }: AssignmentListProps) {
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = async (assignment: Assignment) => {
    if (!confirm(`Are you sure you want to delete "${assignment.title}"? This action cannot be undone.`)) {
      return
    }

    setDeletingId(assignment.id)
    try {
      const result = await deleteAssignment(assignment.id)
      if (result.success) {
        toast.success('Assignment deleted successfully')
      } else {
        toast.error(result.error || 'Failed to delete assignment')
      }
    } catch {
      toast.error('Failed to delete assignment')
    } finally {
      setDeletingId(null)
    }
  }

  const handleToggleStatus = async (assignment: Assignment) => {
    try {
      const result = await toggleAssignmentStatus(assignment.id, assignment.status)
      if (result.success) {
        const newStatus = (result.data as { status?: string })?.status
        toast.success(`Assignment marked as ${newStatus?.replace('_', ' ')}`)
      } else {
        toast.error(result.error || 'Failed to update status')
      }
    } catch {
      toast.error('Failed to update status')
    }
  }

  const formatDueDate = (dateString: string) => {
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

  const getDueDateColor = (dateString: string, status: string) => {
    if (status === 'done') return 'text-green-600'
    
    const date = new Date(dateString)
    if (isPast(date)) return 'text-red-600 font-semibold'
    if (isToday(date)) return 'text-orange-600 font-semibold'
    if (isTomorrow(date)) return 'text-yellow-600'
    
    return 'text-muted-foreground'
  }

  if (assignments.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <GraduationCap className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">No assignments found</h3>
          <p className="text-sm text-muted-foreground text-center">
            Create your first assignment or adjust your filters.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <div className="space-y-3">
        {assignments.map((assignment) => {
          const TypeIcon = TYPE_ICONS[assignment.type]
          const StatusIcon = STATUS_ICONS[assignment.status]
          const isOverdue = isPast(new Date(assignment.due_at)) && assignment.status !== 'done'
          
          return (
            <Card 
              key={assignment.id} 
              className={`transition-all ${
                assignment.status === 'done' ? 'opacity-75' : ''
              } ${isOverdue ? 'border-red-200 bg-red-50/50' : ''}`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start gap-3">
                  <Checkbox
                    checked={assignment.status === 'done'}
                    onCheckedChange={() => handleToggleStatus(assignment)}
                    className="mt-1"
                  />
                  
                  <div className="flex-1 space-y-1">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <TypeIcon className="h-4 w-4 text-muted-foreground" />
                        <h3 className={`font-medium ${
                          assignment.status === 'done' ? 'line-through text-muted-foreground' : ''
                        }`}>
                          {assignment.title}
                        </h3>
                      </div>
                      
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8"
                            disabled={deletingId === assignment.id}
                          >
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setEditingAssignment(assignment)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => handleDelete(assignment)}
                            className="text-destructive"
                          >
                            <Trash className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    
                    {assignment.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {assignment.description}
                      </p>
                    )}
                    
                    <div className="flex items-center gap-3 text-sm">
                      <div className={`flex items-center gap-1 ${getDueDateColor(assignment.due_at, assignment.status)}`}>
                        {isOverdue && assignment.status !== 'done' && (
                          <AlertCircle className="h-3 w-3" />
                        )}
                        <Clock className="h-3 w-3" />
                        <span>{formatDueDate(assignment.due_at)}</span>
                      </div>
                      
                      {assignment.course && (
                        <div className="flex items-center gap-1">
                          <span 
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: assignment.course.color }}
                          />
                          <span className="text-muted-foreground">
                            {assignment.course.code}
                          </span>
                        </div>
                      )}
                      
                      {assignment.weight && (
                        <Badge variant="outline" className="text-xs">
                          {assignment.weight}% of grade
                        </Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Badge 
                        variant="outline"
                        className={`text-xs ${PRIORITY_COLORS[assignment.priority]}`}
                      >
                        {assignment.priority} priority
                      </Badge>
                      
                      <Badge variant="outline" className="text-xs">
                        <StatusIcon className="h-3 w-3 mr-1" />
                        {assignment.status.replace('_', ' ')}
                      </Badge>
                      
                      {assignment.tags && assignment.tags.length > 0 && (
                        <>
                          {assignment.tags.map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </CardHeader>
            </Card>
          )
        })}
      </div>

      {editingAssignment && (
        <Dialog open={!!editingAssignment} onOpenChange={() => setEditingAssignment(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Assignment</DialogTitle>
            </DialogHeader>
            <AssignmentForm
              assignment={editingAssignment}
              courses={courses}
              onSuccess={() => setEditingAssignment(null)}
              onCancel={() => setEditingAssignment(null)}
            />
          </DialogContent>
        </Dialog>
      )}
    </>
  )
}