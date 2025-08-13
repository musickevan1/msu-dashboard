import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Calendar, Clock, AlertCircle } from 'lucide-react'
import { getUpcomingAssignments } from '@/app/(app)/assignments/actions'
import { format, formatDistanceToNow, isPast, isToday, isTomorrow } from 'date-fns'

export async function UpcomingWidget() {
  const upcomingAssignments = await getUpcomingAssignments()

  const formatDueDate = (dateString: string) => {
    const date = new Date(dateString)
    
    if (isPast(date)) {
      return (
        <span className="text-red-600 font-semibold">
          Overdue ({formatDistanceToNow(date, { addSuffix: true })})
        </span>
      )
    }
    
    if (isToday(date)) {
      return `Today at ${format(date, 'h:mm a')}`
    }
    
    if (isTomorrow(date)) {
      return `Tomorrow at ${format(date, 'h:mm a')}`
    }
    
    // For dates within the week
    const daysUntil = Math.ceil((date.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    if (daysUntil <= 7) {
      return `${format(date, 'EEEE')} at ${format(date, 'h:mm a')}`
    }
    
    return format(date, 'MMM d at h:mm a')
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'destructive'
      case 'medium':
        return 'default'
      case 'low':
        return 'secondary'
      default:
        return 'secondary'
    }
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'homework':
        return 'HW'
      case 'project':
        return 'Project'
      case 'exam':
        return 'Exam'
      case 'quiz':
        return 'Quiz'
      case 'reading':
        return 'Reading'
      default:
        return type
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Upcoming Assignments
        </CardTitle>
      </CardHeader>
      <CardContent>
        {upcomingAssignments.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground text-sm">
              No assignments due in the next 7 days.
            </p>
            <p className="text-muted-foreground text-sm mt-1">
              You&apos;re all caught up! 🎉
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {upcomingAssignments.map((assignment) => {
              const isOverdue = isPast(new Date(assignment.due_at))
              
              return (
                <div
                  key={assignment.id}
                  className={`p-3 border rounded-lg ${
                    isOverdue ? 'border-red-200 bg-red-50/50' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-sm">{assignment.title}</h4>
                        {isOverdue && (
                          <AlertCircle className="h-3 w-3 text-destructive" />
                        )}
                      </div>
                      {assignment.description && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                          {assignment.description}
                        </p>
                      )}
                      <div className="flex items-center gap-2 mt-2">
                        {assignment.course && (
                          <>
                            <span
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: assignment.course.color }}
                            />
                            <span className="text-xs text-muted-foreground">
                              {assignment.course.code}
                            </span>
                          </>
                        )}
                        <Badge variant="outline" className="text-xs">
                          {getTypeLabel(assignment.type)}
                        </Badge>
                        <Badge 
                          variant={getPriorityColor(assignment.priority)}
                          className="text-xs"
                        >
                          {assignment.priority}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>{formatDueDate(assignment.due_at)}</span>
                      </div>
                      {assignment.weight && (
                        <Badge variant="secondary" className="text-xs mt-1">
                          {assignment.weight}%
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}