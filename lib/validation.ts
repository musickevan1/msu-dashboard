import { z } from 'zod'

// M1 Validation Schemas - Aligned with database schema

export const AssignmentStatusSchema = z.enum(['not_started', 'in_progress', 'done'])
export const PrioritySchema = z.enum(['low', 'medium', 'high'])
export const AssignmentTypeSchema = z.enum(['homework', 'project', 'exam', 'quiz', 'reading'])

export const CourseSchema = z.object({
  id: z.string().uuid().optional(),
  code: z.string().min(1, 'Course code is required').max(20),
  name: z.string().min(1, 'Course name is required').max(100),
  color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Invalid color format').default('#3b82f6'),
  professor: z.object({
    name: z.string().optional(),
    email: z.string().email().optional().or(z.literal('')),
    office: z.string().optional(),
    office_hours: z.string().optional(),
  }).optional().default({}),
  location: z.string().optional(),
  meeting_days: z.array(z.number().min(0).max(6)).default([]),
  start_time: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format').optional(),
  end_time: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format').optional(),
  semester: z.string().min(1, 'Semester is required'),
})

export const AssignmentSchema = z.object({
  id: z.string().uuid().optional(),
  course_id: z.string().uuid().nullable().optional(),
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().optional(),
  due_at: z.string().datetime('Invalid due date'),
  status: AssignmentStatusSchema.default('not_started'),
  priority: PrioritySchema.default('medium'),
  type: AssignmentTypeSchema,
  weight: z.number().min(0).max(100).optional(),
  tags: z.array(z.string()).optional().default([]),
  notes: z.string().optional(),
})

export const TaskSchema = z.object({
  id: z.string().uuid().optional(),
  course_id: z.string().uuid().nullable().optional(),
  title: z.string().min(1, 'Title is required').max(200),
  notes: z.string().optional(),
  due_at: z.string().datetime().nullable().optional(),
  priority: PrioritySchema.default('medium'),
  completed_at: z.string().datetime().nullable().optional(),
  tags: z.array(z.string()).optional().default([]),
})

export const EventTypeSchema = z.enum(['personal', 'class', 'assignment', 'study', 'meeting', 'other'])
export const RecurrenceTypeSchema = z.enum(['none', 'daily', 'weekly', 'monthly', 'yearly'])

export const RecurrenceRuleSchema = z.object({
  frequency: RecurrenceTypeSchema,
  interval: z.number().min(1).max(365),
  byWeekDay: z.array(z.number().min(0).max(6)).optional(),
  count: z.number().min(1).max(1000).optional(),
  until: z.string().datetime().optional(),
  exceptions: z.array(z.string().datetime()).optional(),
}).optional()

// Updated Event schemas to match database schema
export const eventSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().optional().nullable(),
  location: z.string().optional().nullable(),
  start_time: z.string().datetime('Invalid start time'),
  end_time: z.string().datetime('Invalid end time'),
  all_day: z.boolean().default(false),
  event_type: z.enum(['class', 'assignment', 'exam', 'personal', 'study']).default('personal'),
  color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Invalid color format').default('#3b82f6'),
  course_id: z.string().uuid().nullable().optional(),
  is_recurring: z.boolean().default(false),
  recurrence_pattern: z.object({
    type: z.enum(['daily', 'weekly', 'monthly']),
    interval: z.number().min(1).max(365),
    days: z.array(z.string()).optional(), // ['monday', 'wednesday', 'friday']
  }).nullable().optional(),
  recurrence_end: z.string().date().nullable().optional(),
  parent_event_id: z.string().uuid().nullable().optional(),
}).refine((data) => {
  // Validate that end_time is after start_time
  return new Date(data.end_time) > new Date(data.start_time)
}, {
  message: "End time must be after start time",
  path: ["end_time"],
})

// For updating events (partial schema)
export const eventUpdateSchema = eventSchema.partial().omit({ 
  id: true, 
  is_recurring: true,
  recurrence_pattern: true,
  recurrence_end: true,
  parent_event_id: true 
})

// Keep the old schema for backward compatibility
export const EventSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().optional(),
  location: z.string().optional(),
  start_at: z.string().datetime('Invalid start time'),
  end_at: z.string().datetime('Invalid end time'),
  all_day: z.boolean().default(false),
  color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Invalid color format').default('#3b82f6'),
  type: EventTypeSchema.default('personal'),
  course_id: z.string().uuid().nullable().optional(),
  assignment_id: z.string().uuid().nullable().optional(),
  recurrence_type: RecurrenceTypeSchema.default('none'),
  recurrence_rule: RecurrenceRuleSchema,
  recurrence_end_date: z.string().datetime().nullable().optional(),
  parent_event_id: z.string().uuid().nullable().optional(),
}).refine((data) => {
  // Validate that end_at is after start_at
  return new Date(data.end_at) > new Date(data.start_at)
}, {
  message: "End time must be after start time",
  path: ["end_at"],
})

export const HabitSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(1, 'Habit name is required').max(100),
  schedule: z.object({
    days: z.array(z.number().min(0).max(6)),
  }),
  goal_per_week: z.number().min(1).max(7),
})

export const StudySessionSchema = z.object({
  id: z.string().uuid().optional(),
  started_at: z.string().datetime(),
  duration_min: z.number().min(1),
  course_id: z.string().uuid().optional(),
  assignment_id: z.string().uuid().optional(),
  notes: z.string().optional(),
})

export const NoteSchema = z.object({
  id: z.string().uuid().optional(),
  course_id: z.string().uuid().optional(),
  title: z.string().min(1, 'Title is required').max(200),
  content_md: z.string(),
})

// Form schemas (for client-side validation)
export const CourseFormSchema = CourseSchema.omit({ id: true })
export const AssignmentFormSchema = AssignmentSchema.omit({ id: true })
export const TaskFormSchema = TaskSchema.omit({ id: true })
export const EventFormSchema = EventSchema.omit({ id: true })
export const HabitFormSchema = HabitSchema.omit({ id: true })
export const NoteFormSchema = NoteSchema.omit({ id: true })

export type CourseFormData = z.infer<typeof CourseFormSchema>
export type AssignmentFormData = z.infer<typeof AssignmentFormSchema>
export type TaskFormData = z.infer<typeof TaskFormSchema>
export type EventFormData = z.infer<typeof EventFormSchema>
export type HabitFormData = z.infer<typeof HabitFormSchema>
export type NoteFormData = z.infer<typeof NoteFormSchema>