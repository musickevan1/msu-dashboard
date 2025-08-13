'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { CourseForm } from './CourseForm'
import { deleteCourse } from '@/app/(app)/courses/actions'
import type { Course } from '@/lib/types'
import { MoreVertical, Edit, Trash, Mail, MapPin, Clock, Calendar } from 'lucide-react'
import { toast } from 'sonner'

interface CourseCardProps {
  course: Course
}

const DAYS_ABBR = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

export function CourseCard({ course }: CourseCardProps) {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
      return
    }

    setIsDeleting(true)
    try {
      const result = await deleteCourse(course.id)
      if (result.success) {
        toast.success('Course deleted successfully')
      } else {
        toast.error(result.error || 'Failed to delete course')
      }
    } catch {
      toast.error('Failed to delete course')
    } finally {
      setIsDeleting(false)
    }
  }

  const formatMeetingDays = (days: number[]) => {
    if (!days || days.length === 0) return 'No meeting days set'
    return days.sort((a, b) => a - b).map(d => DAYS_ABBR[d]).join('')
  }

  const formatMeetingTime = () => {
    if (!course.start_time || !course.end_time) return null
    return `${course.start_time} - ${course.end_time}`
  }

  return (
    <>
      <Card className="relative overflow-hidden">
        <div 
          className="absolute top-0 left-0 w-full h-1"
          style={{ backgroundColor: course.color }}
        />
        
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-lg flex items-center gap-2">
                <span 
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: course.color }}
                />
                {course.code}
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">{course.name}</p>
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setIsEditDialogOpen(true)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="text-destructive"
                >
                  <Trash className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>{course.semester}</span>
          </div>
          
          {course.location && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>{course.location}</span>
            </div>
          )}
          
          {course.meeting_days && course.meeting_days.length > 0 && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>
                {formatMeetingDays(course.meeting_days)}
                {formatMeetingTime() && ` • ${formatMeetingTime()}`}
              </span>
            </div>
          )}
          
          {course.professor?.name && (
            <div className="pt-2 border-t">
              <p className="text-sm font-medium">{course.professor.name}</p>
              {course.professor.email && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                  <Mail className="h-3 w-3" />
                  <a 
                    href={`mailto:${course.professor.email}`}
                    className="hover:underline"
                  >
                    {course.professor.email}
                  </a>
                </div>
              )}
              {course.professor.office_hours && (
                <p className="text-xs text-muted-foreground mt-1">
                  Office Hours: {course.professor.office_hours}
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Course</DialogTitle>
          </DialogHeader>
          <CourseForm
            course={course}
            onSuccess={() => setIsEditDialogOpen(false)}
            onCancel={() => setIsEditDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  )
}