import { Suspense } from 'react'
import { getTasks } from './actions'
import { getCourses } from '../courses/actions'
import { TaskList } from '@/components/tasks/TaskList'
import { TaskForm } from '@/components/tasks/TaskForm'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Plus } from 'lucide-react'
import type { Course } from '@/lib/types'

function TasksSkeleton() {
  return (
    <div className="space-y-2">
      {[1, 2, 3].map((i) => (
        <Card key={i} className="h-20 animate-pulse">
          <CardContent className="p-4">
            <div className="h-4 bg-muted rounded w-1/3 mb-2" />
            <div className="h-3 bg-muted rounded w-1/2" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

interface TasksContentProps {
  showCompleted: boolean
  courses: Course[]
}

async function TasksContent({ showCompleted, courses }: TasksContentProps) {
  const tasks = await getTasks({ completed: showCompleted })
  return <TaskList tasks={tasks} courses={courses} showCompleted={showCompleted} />
}

export default async function TasksPage() {
  const courses = await getCourses()
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tasks</h1>
          <p className="text-muted-foreground">
            Manage your to-do list and track progress
          </p>
        </div>
        
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Task
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Task</DialogTitle>
            </DialogHeader>
            <TaskForm courses={courses} />
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="pending" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
        </TabsList>
        
        <TabsContent value="pending" className="mt-4">
          <Suspense fallback={<TasksSkeleton />}>
            <TasksContent showCompleted={false} courses={courses} />
          </Suspense>
        </TabsContent>
        
        <TabsContent value="completed" className="mt-4">
          <Suspense fallback={<TasksSkeleton />}>
            <TasksContent showCompleted={true} courses={courses} />
          </Suspense>
        </TabsContent>
      </Tabs>
    </div>
  )
}