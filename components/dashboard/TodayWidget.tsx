import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Clock, AlertCircle, BookOpen, GraduationCap, ListTodo } from 'lucide-react'
import { getCourses } from '@/app/(app)/courses/actions'
import { getAssignments } from '@/app/(app)/assignments/actions'
import { getTodayTasks } from '@/app/(app)/tasks/actions'
import { format, isToday, isPast } from 'date-fns'

async function getTodaysClasses() {
  const courses = await getCourses()
  const today = new Date().getDay() // 0 = Sunday, 1 = Monday, etc.
  
  // Filter courses that meet today
  return courses.filter(course => 
    course.meeting_days?.includes(today)
  ).sort((a, b) => {
    // Sort by start time
    if (!a.start_time || !b.start_time) return 0
    return a.start_time.localeCompare(b.start_time)
  })
}

async function getTodaysAssignments() {
  const assignments = await getAssignments()
  
  // Filter assignments due today
  return assignments.filter(assignment => {
    if (!assignment.due_at) return false
    return isToday(new Date(assignment.due_at)) && assignment.status !== 'done'
  }).sort((a, b) => {
    // Sort by due time
    return new Date(a.due_at).getTime() - new Date(b.due_at).getTime()
  })
}

export async function TodayWidget() {
  const [todaysClasses, todaysAssignments, todaysTasks] = await Promise.all([
    getTodaysClasses(),
    getTodaysAssignments(),
    getTodayTasks()
  ])

  const formatClassTime = (startTime?: string, endTime?: string) => {
    if (!startTime || !endTime) return 'Time TBD'
    
    const formatTime = (time: string) => {
      const [hours, minutes] = time.split(':').map(Number)
      const period = hours >= 12 ? 'PM' : 'AM'
      const displayHours = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours
      return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`
    }
    
    return `${formatTime(startTime)} - ${formatTime(endTime)}`
  }

  const formatDueTime = (dateString: string) => {
    const date = new Date(dateString)
    if (isPast(date)) {
      return <span className="text-red-600 font-semibold">Overdue</span>
    }
    return format(date, 'h:mm a')
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Today&apos;s Schedule
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Today's Classes Section */}
        {todaysClasses.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Classes Today
            </h3>
            <div className="space-y-2">
              {todaysClasses.map((course) => (
                <div
                  key={course.id}
                  className="flex items-center gap-3 p-2 rounded-lg bg-muted/50"
                >
                  <div
                    className="w-2 h-12 rounded-full"
                    style={{ backgroundColor: course.color }}
                  />
                  <div className="flex-1">
                    <div className="font-medium text-sm">{course.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {course.code} • {course.location || 'No location set'}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatClassTime(course.start_time, course.end_time)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Assignments Due Today */}
        {todaysAssignments.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2">
              <GraduationCap className="h-4 w-4" />
              Assignments Due Today
            </h3>
            <div className="space-y-2">
              {todaysAssignments.map((assignment) => (
                <div
                  key={assignment.id}
                  className="flex items-center gap-3 p-2 rounded-lg border"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-sm">{assignment.title}</h4>
                      {isPast(new Date(assignment.due_at)) && (
                        <AlertCircle className="h-3 w-3 text-destructive" />
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      {assignment.course && (
                        <>
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: assignment.course.color }}
                          />
                          <span>{assignment.course.code}</span>
                          <span>•</span>
                        </>
                      )}
                      <span>Due {formatDueTime(assignment.due_at)}</span>
                      <Badge
                        variant={assignment.priority === 'high' ? 'destructive' : 'secondary'}
                        className="text-xs"
                      >
                        {assignment.priority}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tasks Due Today */}
        {todaysTasks.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2">
              <ListTodo className="h-4 w-4" />
              Tasks for Today
            </h3>
            <div className="space-y-2">
              {todaysTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-3 p-2 rounded-lg border"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-sm">{task.title}</h4>
                      {task.due_at && isPast(new Date(task.due_at)) && (
                        <AlertCircle className="h-3 w-3 text-destructive" />
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      {task.course && (
                        <>
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: task.course.color }}
                          />
                          <span>{task.course.code}</span>
                        </>
                      )}
                      {task.due_at && (
                        <>
                          {task.course && <span>•</span>}
                          <span>Due {formatDueTime(task.due_at)}</span>
                        </>
                      )}
                      <Badge
                        variant={task.priority === 'high' ? 'destructive' : 'secondary'}
                        className="text-xs"
                      >
                        {task.priority}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {todaysClasses.length === 0 && todaysAssignments.length === 0 && todaysTasks.length === 0 && (
          <div className="text-center py-8">
            <p className="text-muted-foreground text-sm">
              No classes, assignments, or tasks scheduled for today.
            </p>
            <p className="text-muted-foreground text-sm mt-1">
              Enjoy your free day! 🎉
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}