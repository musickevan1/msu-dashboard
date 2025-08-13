import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Calendar, Clock, BookOpen } from 'lucide-react'
import { getCourses } from '@/app/(app)/courses/actions'
import { getAssignments } from '@/app/(app)/assignments/actions'
import { format, startOfWeek, endOfWeek, isWithinInterval, isSameDay } from 'date-fns'

async function getWeekSchedule() {
  const courses = await getCourses()
  const schedule: Record<number, typeof courses> = {}
  
  // Group courses by day of week
  for (let day = 0; day < 7; day++) {
    schedule[day] = courses.filter(course => 
      course.meeting_days?.includes(day)
    ).sort((a, b) => {
      if (!a.start_time || !b.start_time) return 0
      return a.start_time.localeCompare(b.start_time)
    })
  }
  
  return schedule
}

async function getWeekAssignments() {
  const assignments = await getAssignments()
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 0 })
  const weekEnd = endOfWeek(new Date(), { weekStartsOn: 0 })
  
  // Filter assignments due this week
  return assignments.filter(assignment => {
    const dueDate = new Date(assignment.due_at)
    return isWithinInterval(dueDate, { start: weekStart, end: weekEnd }) && 
           assignment.status !== 'done'
  }).sort((a, b) => {
    return new Date(a.due_at).getTime() - new Date(b.due_at).getTime()
  })
}

export async function WeekWidget() {
  const [weekSchedule, weekAssignments] = await Promise.all([
    getWeekSchedule(),
    getWeekAssignments()
  ])

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const today = new Date().getDay()

  const formatClassTime = (startTime?: string, endTime?: string) => {
    if (!startTime || !endTime) return ''
    
    const formatTime = (time: string) => {
      const [hours, minutes] = time.split(':').map(Number)
      const period = hours >= 12 ? 'PM' : 'AM'
      const displayHours = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours
      return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`
    }
    
    return `${formatTime(startTime)} - ${formatTime(endTime)}`
  }

  // Group assignments by day
  const assignmentsByDay: Record<number, typeof weekAssignments> = {}
  for (let day = 0; day < 7; day++) {
    const dayDate = new Date()
    dayDate.setDate(dayDate.getDate() - dayDate.getDay() + day)
    
    assignmentsByDay[day] = weekAssignments.filter(assignment => {
      const dueDate = new Date(assignment.due_at)
      return isSameDay(dueDate, dayDate)
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          This Week
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Week Schedule Grid */}
          <div className="grid grid-cols-7 gap-2">
            {dayNames.map((dayName, dayIndex) => {
              const isToday = dayIndex === today
              const dayClasses = weekSchedule[dayIndex] || []
              const dayAssignments = assignmentsByDay[dayIndex] || []
              
              return (
                <div
                  key={dayIndex}
                  className={`border rounded-lg p-2 ${
                    isToday ? 'bg-primary/5 border-primary' : ''
                  }`}
                >
                  <div className="text-xs font-medium mb-2">
                    {dayName.slice(0, 3)}
                    {isToday && (
                      <Badge variant="default" className="ml-1 text-xs">
                        Today
                      </Badge>
                    )}
                  </div>
                  
                  {/* Classes for this day */}
                  {dayClasses.length > 0 && (
                    <div className="space-y-1 mb-2">
                      {dayClasses.map((course) => (
                        <div
                          key={course.id}
                          className="text-xs p-1 rounded"
                          style={{ 
                            backgroundColor: `${course.color}20`,
                            borderLeft: `2px solid ${course.color}`
                          }}
                        >
                          <div className="font-medium">{course.code}</div>
                          <div className="text-[10px] text-muted-foreground">
                            {formatClassTime(course.start_time, course.end_time)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {/* Assignments due this day */}
                  {dayAssignments.length > 0 && (
                    <div className="space-y-1">
                      {dayAssignments.map((assignment) => (
                        <div
                          key={assignment.id}
                          className="text-xs p-1 rounded bg-orange-50 border-l-2 border-orange-400"
                        >
                          <div className="font-medium text-orange-900 truncate">
                            {assignment.title}
                          </div>
                          <div className="text-[10px] text-orange-700">
                            Due {format(new Date(assignment.due_at), 'h:mm a')}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {/* Empty state */}
                  {dayClasses.length === 0 && dayAssignments.length === 0 && (
                    <div className="text-[10px] text-muted-foreground text-center py-2">
                      -
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Week Summary */}
          <div className="pt-2 border-t">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <BookOpen className="h-3 w-3" />
                  <span>
                    {Object.values(weekSchedule).flat().length} classes
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  <span>
                    {weekAssignments.length} assignments due
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}