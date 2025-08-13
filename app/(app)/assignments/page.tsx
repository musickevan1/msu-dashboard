import { Suspense } from 'react'
import { getAssignments } from './actions'
import { getCourses } from '../courses/actions'
import { AssignmentList } from '@/components/assignments/AssignmentList'
import { AssignmentForm } from '@/components/assignments/AssignmentForm'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Plus } from 'lucide-react'

function AssignmentsSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <Card key={i} className="h-32 animate-pulse">
          <CardContent className="p-6">
            <div className="h-4 bg-muted rounded w-1/3 mb-2" />
            <div className="h-3 bg-muted rounded w-1/2" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

interface AssignmentsContentProps {
  searchParams?: {
    status?: 'not_started' | 'in_progress' | 'done'
    course?: string
    priority?: 'low' | 'medium' | 'high'
    type?: string
  }
}

async function AssignmentsContent({ searchParams }: AssignmentsContentProps) {
  const [assignments, courses] = await Promise.all([
    getAssignments({
      status: searchParams?.status,
      course_id: searchParams?.course,
      priority: searchParams?.priority,
      type: searchParams?.type,
    }),
    getCourses()
  ])

  return <AssignmentList assignments={assignments} courses={courses} />
}

export default async function AssignmentsPage({
  searchParams
}: {
  searchParams?: Promise<{
    status?: 'not_started' | 'in_progress' | 'done'
    course?: string
    priority?: 'low' | 'medium' | 'high'
    type?: string
  }>
}) {
  const resolvedSearchParams = await searchParams
  const courses = await getCourses()
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Assignments</h1>
          <p className="text-muted-foreground">
            Track and manage all your assignments
          </p>
        </div>
        
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Assignment
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Assignment</DialogTitle>
            </DialogHeader>
            <AssignmentForm courses={courses} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col gap-4">
        {/* Status Tabs */}
        <Tabs defaultValue={resolvedSearchParams?.status || 'all'} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all" asChild>
              <a href="/assignments">All</a>
            </TabsTrigger>
            <TabsTrigger value="not_started" asChild>
              <a href="/assignments?status=not_started">Not Started</a>
            </TabsTrigger>
            <TabsTrigger value="in_progress" asChild>
              <a href="/assignments?status=in_progress">In Progress</a>
            </TabsTrigger>
            <TabsTrigger value="done" asChild>
              <a href="/assignments?status=done">Done</a>
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Filters */}
        <div className="flex gap-2">
          <Select 
            value={resolvedSearchParams?.course || 'all'}
            onValueChange={(value) => {
              const params = new URLSearchParams(window.location.search)
              if (value === 'all') {
                params.delete('course')
              } else {
                params.set('course', value)
              }
              window.location.href = `/assignments?${params.toString()}`
            }}
          >
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Filter by course" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Courses</SelectItem>
              {courses.map((course) => (
                <SelectItem key={course.id} value={course.id}>
                  {course.code} - {course.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select 
            value={resolvedSearchParams?.priority || 'all'}
            onValueChange={(value) => {
              const params = new URLSearchParams(window.location.search)
              if (value === 'all') {
                params.delete('priority')
              } else {
                params.set('priority', value)
              }
              window.location.href = `/assignments?${params.toString()}`
            }}
          >
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>

          <Select 
            value={resolvedSearchParams?.type || 'all'}
            onValueChange={(value) => {
              const params = new URLSearchParams(window.location.search)
              if (value === 'all') {
                params.delete('type')
              } else {
                params.set('type', value)
              }
              window.location.href = `/assignments?${params.toString()}`
            }}
          >
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="homework">Homework</SelectItem>
              <SelectItem value="project">Project</SelectItem>
              <SelectItem value="exam">Exam</SelectItem>
              <SelectItem value="quiz">Quiz</SelectItem>
              <SelectItem value="reading">Reading</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <Suspense fallback={<AssignmentsSkeleton />}>
        <AssignmentsContent searchParams={resolvedSearchParams} />
      </Suspense>
    </div>
  )
}