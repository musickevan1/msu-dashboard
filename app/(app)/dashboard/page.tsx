import { Suspense } from 'react'
import { TodayWidget } from '@/components/dashboard/TodayWidget'
import { WeekWidget } from '@/components/dashboard/WeekWidget'
import { UpcomingWidget } from '@/components/dashboard/UpcomingWidget'
import { HabitsWidget } from '@/components/dashboard/HabitsWidget'
import { Card, CardContent } from '@/components/ui/card'

function WidgetSkeleton() {
  return (
    <Card className="animate-pulse">
      <CardContent className="p-6">
        <div className="h-4 bg-muted rounded w-1/3 mb-4" />
        <div className="space-y-3">
          <div className="h-3 bg-muted rounded w-full" />
          <div className="h-3 bg-muted rounded w-4/5" />
          <div className="h-3 bg-muted rounded w-3/4" />
        </div>
      </CardContent>
    </Card>
  )
}

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Your academic overview for today and this week
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="md:col-span-2 lg:col-span-2">
          <Suspense fallback={<WidgetSkeleton />}>
            <TodayWidget />
          </Suspense>
        </div>
        <div>
          <HabitsWidget />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Suspense fallback={<WidgetSkeleton />}>
          <WeekWidget />
        </Suspense>
        <Suspense fallback={<WidgetSkeleton />}>
          <UpcomingWidget />
        </Suspense>
      </div>
    </div>
  )
}