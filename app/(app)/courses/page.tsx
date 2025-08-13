import { Suspense } from 'react'
import { getCourses } from './actions'
import { CourseCard } from '@/components/courses/CourseCard'
import { CourseForm } from '@/components/courses/CourseForm'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Card, CardContent } from '@/components/ui/card'
import { Plus, BookOpen } from 'lucide-react'

function CoursesSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((i) => (
        <Card key={i} className="h-48 animate-pulse">
          <CardContent className="p-6">
            <div className="h-4 bg-muted rounded w-1/2 mb-2" />
            <div className="h-3 bg-muted rounded w-3/4" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

async function CoursesList() {
  const courses = await getCourses()
  
  if (courses.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">No courses yet</h3>
          <p className="text-sm text-muted-foreground text-center mb-4">
            Get started by adding your first course for this semester.
          </p>
        </CardContent>
      </Card>
    )
  }

  // Group courses by semester
  const coursesBySemester = courses.reduce((acc, course) => {
    const semester = course.semester
    if (!acc[semester]) {
      acc[semester] = []
    }
    acc[semester].push(course)
    return acc
  }, {} as Record<string, typeof courses>)

  // Sort semesters (most recent first)
  const sortedSemesters = Object.keys(coursesBySemester).sort((a, b) => {
    // Simple comparison - you might want to improve this
    return b.localeCompare(a)
  })

  return (
    <div className="space-y-6">
      {sortedSemesters.map((semester) => (
        <div key={semester}>
          <h2 className="text-lg font-semibold mb-3">
            {semester}
            <span className="text-sm font-normal text-muted-foreground ml-2">
              ({coursesBySemester[semester].length} courses)
            </span>
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {coursesBySemester[semester].map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export default function CoursesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Courses</h1>
          <p className="text-muted-foreground">
            Manage your courses and class schedule
          </p>
        </div>
        
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Course
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Course</DialogTitle>
            </DialogHeader>
            <CourseForm />
          </DialogContent>
        </Dialog>
      </div>
      
      <Suspense fallback={<CoursesSkeleton />}>
        <CoursesList />
      </Suspense>
    </div>
  )
}