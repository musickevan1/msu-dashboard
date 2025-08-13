'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Target, CheckCircle } from 'lucide-react'
import { getDayAbbr } from '@/lib/dates'

// Mock habits data
const mockHabits = [
  {
    id: '1',
    name: 'Study 2 hours',
    goal_per_week: 5,
    completed_this_week: 3,
    completed_today: false
  },
  {
    id: '2',
    name: 'Review notes',
    goal_per_week: 7,
    completed_this_week: 4,
    completed_today: true
  },
  {
    id: '3',
    name: 'Exercise',
    goal_per_week: 3,
    completed_this_week: 2,
    completed_today: false
  }
]

export function HabitsWidget() {
  const handleToggleHabit = (id: string) => {
    // TODO: Implement habit toggle functionality
    console.log('Toggle habit:', id)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          Today&apos;s Habits
        </CardTitle>
      </CardHeader>
      <CardContent>
        {mockHabits.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">
            No habits tracked
          </p>
        ) : (
          <div className="space-y-3">
            {mockHabits.map((habit) => (
              <div
                key={habit.id}
                className="flex items-center justify-between p-3 border rounded-lg"
              >
                <div className="flex-1">
                  <h4 className="font-medium">{habit.name}</h4>
                  <div className="text-sm text-muted-foreground">
                    {habit.completed_this_week}/{habit.goal_per_week} this week
                  </div>
                  <div className="flex gap-1 mt-2">
                    {Array.from({ length: 7 }, (_, i) => (
                      <div
                        key={i}
                        className={`w-6 h-6 rounded-full text-xs flex items-center justify-center ${
                          i < habit.completed_this_week
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-400'
                        }`}
                      >
                        {getDayAbbr(i)[0]}
                      </div>
                    ))}
                  </div>
                </div>
                <Button
                  size="sm"
                  variant={habit.completed_today ? 'default' : 'outline'}
                  onClick={() => handleToggleHabit(habit.id)}
                >
                  <CheckCircle className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}