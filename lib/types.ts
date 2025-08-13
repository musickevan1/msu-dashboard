// M1 Type Definitions - Aligned with database schema

export type AssignmentStatus = 'not_started' | 'in_progress' | 'done'
export type Priority = 'low' | 'medium' | 'high'
export type AssignmentType = 'homework' | 'project' | 'exam' | 'quiz' | 'reading'

export interface Course {
  id: string
  user_id: string
  code: string
  name: string
  color: string
  professor?: {
    name?: string
    email?: string
    office?: string
    office_hours?: string
  }
  location?: string
  meeting_days: number[] // 0=Sunday, 1=Monday, etc.
  start_time?: string // HH:MM format
  end_time?: string   // HH:MM format
  semester: string
  created_at: string
  updated_at: string
  deleted_at?: string | null
}

export interface Assignment {
  id: string
  user_id: string
  course_id?: string | null
  title: string
  description?: string
  due_at: string // UTC timestamp
  status: AssignmentStatus
  priority: Priority
  type: AssignmentType
  weight?: number
  tags?: string[]
  notes?: string
  created_at: string
  updated_at: string
  deleted_at?: string | null
  course?: Course
}

export interface Task {
  id: string
  user_id: string
  course_id?: string | null
  title: string
  notes?: string
  due_at?: string | null // UTC timestamp
  priority: Priority
  completed_at?: string | null
  tags?: string[]
  created_at: string
  updated_at: string
  deleted_at?: string | null
  course?: Course
}

export type EventType = 'personal' | 'class' | 'assignment' | 'study' | 'meeting' | 'other'
export type RecurrenceType = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly'

export interface RecurrenceRule {
  frequency: RecurrenceType
  interval: number
  byWeekDay?: number[] // 0=Sunday, 1=Monday, etc.
  count?: number
  until?: string
  exceptions?: string[] // ISO date strings to skip
}

// Database Event type (matches actual schema)
export interface CalendarEvent {
  id: string
  user_id: string
  title: string
  description?: string | null
  start_time: string
  end_time: string
  all_day: boolean
  event_type: 'class' | 'assignment' | 'exam' | 'personal' | 'study'
  color: string
  location?: string | null
  course_id?: string | null
  is_recurring: boolean
  recurrence_pattern?: {
    type: 'daily' | 'weekly' | 'monthly'
    interval: number
    days?: string[]
  } | null
  recurrence_end?: string | null
  parent_event_id?: string | null
  created_at: string
  updated_at: string
  course?: Course
}

// UI Event type (for calendar component)
export interface Event {
  id: string
  user_id: string
  title: string
  description?: string
  location?: string
  start_at: string
  end_at: string
  all_day: boolean
  color: string
  type: EventType
  course_id?: string | null
  assignment_id?: string | null
  recurrence_type: RecurrenceType
  recurrence_rule?: RecurrenceRule | null
  recurrence_end_date?: string | null
  parent_event_id?: string | null
  created_at: string
  updated_at: string
  deleted_at?: string | null
  course?: Course
  assignment?: Assignment
  is_recurring_instance?: boolean
}

export interface Habit {
  id: string
  user_id: string
  name: string
  schedule: {
    days: number[] // 0=Sunday, 1=Monday, etc.
  }
  goal_per_week: number
  streak: number
  last_completed_at?: string
  created_at: string
  updated_at: string
  deleted_at?: string | null
}

export interface StudySession {
  id: string
  user_id: string
  started_at: string
  duration_min: number
  course_id?: string
  notes?: string
  created_at: string
  updated_at: string
  deleted_at?: string | null
  course?: Course
}

export interface Note {
  id: string
  user_id: string
  course_id?: string
  title: string
  content_md: string
  created_at: string
  updated_at: string
  deleted_at?: string | null
  course?: Course
}

export interface WidgetConfig {
  id: string
  user_id: string
  layout_json: {
    widgets: Array<{
      id: string
      type: string
      position: { x: number; y: number }
      size: { width: number; height: number }
      visible: boolean
    }>
  }
  created_at: string
  updated_at: string
  deleted_at?: string | null
}