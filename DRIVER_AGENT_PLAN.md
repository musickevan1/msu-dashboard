# DRIVER AGENT BUILD PLAN

## Overview
- **Goal**: Complete M1 (Core CRUD + Real Data) and prepare M2/M3
- **Default architecture**: Hybrid (Server Actions for writes + RSC for reads). Optional switch to API routes if external API is needed
- **Timeline**: M1 in 2-3 days, M2 in 1.5-2 weeks, M3 in 1.5 weeks

## Environment Prerequisites
- Supabase project with RLS enabled
- Environment variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- Node LTS, npm
- Resend API key (optional for email features)
- Timeline: August-September 2025

## Phases and Milestones

### M1: Core CRUD + Real Data (2-3 days)
- Courses CRUD via server actions
- Assignments CRUD + status management
- Tasks CRUD
- Dashboard widgets read from DB
- Quick Add minimal parser
- Loading/error/toasts; remove mocks

### M2: Calendar & Scheduling (1.5-2 weeks)
- Library selection
- Event model
- Basic month/week/day views
- Drag-and-drop events
- Recurring events

### M3: Habits & Study Tools (1.5 weeks)
- Habit tracking basics
- Pomodoro timer
- Session logging
- Progress visualization

## Execution Order (Strict)
1. DB hardening (enums, audit fields, indexes, RLS checks)
2. Courses actions + UI
3. Assignments actions + UI
4. Tasks actions + UI
5. Dashboard migration to real data
6. Quick Add parser + wiring
7. UX polish (toasts, error, skeletons)
8. Remove mocks + cleanup
9. Tests (unit/integration/E2E smoke)
10. Deploy config

## Ticket Backlog (M1)

### T-01: DB Hardening and Enums
**Goal**: Audit fields, enums, indexes, RLS validation

**Files**:
- `supabase/schema.sql`
- `supabase/schema-fixed.sql`

**Changes**:
- Add `created_at`, `updated_at` (default now), `deleted_at` (nullable)
- Enums: 
  - `assignment_status` (not_started, in_progress, done)
  - `priority` (low, medium, high)
  - `assignment_type` (homework, project, exam, quiz, reading)
- Unique: `(user_id, course_code, semester)`
- Indexes: ON `(user_id)`, `(due_at)` where applicable
- Ensure FKs and cascade rules

**Acceptance**: Migrations apply cleanly; RLS restricts to auth.uid()

**Risks**: RLS blocking writes; test with anon key

---

### T-02: Courses – Server Actions + UI
**Files**:
- `app/(app)/courses/actions.ts` (createCourse, updateCourse, deleteCourse)
- `app/(app)/courses/page.tsx` (RSC fetch; render list + form; Suspense/skeleton)
- `components/courses/CourseForm.tsx`
- `components/courses/CourseCard.tsx`
- `lib/validation.ts` (courseSchema)
- `lib/types.ts` (Course interface)

**Acceptance**: Create/edit/delete course; list updates via revalidatePath; validation errors surfaced

---

### T-03: Assignments – CRUD + Status
**Files**:
- `app/(app)/assignments/actions.ts` (create, update, delete, toggleComplete)
- `app/(app)/assignments/page.tsx` (RSC fetch; filters by status/course; sort by due_at)
- `components/assignments/AssignmentForm.tsx`
- `components/assignments/AssignmentList.tsx`
- `lib/validation.ts` (assignmentSchema)
- `lib/types.ts` (Assignment interface)

**Acceptance**: Create/update/delete; filter/sort; toggle status

---

### T-04: Tasks – CRUD
**Files**:
- `app/(app)/tasks/actions.ts` (create, update, delete, toggleComplete)
- `components/tasks/TaskForm.tsx`
- `components/tasks/TaskList.tsx`
- `lib/validation.ts` (taskSchema)
- `lib/types.ts` (Task interface)

**Acceptance**: Add/edit/delete tasks; toggle complete; optional course link

---

### T-05: Dashboard to Real Data
**Files**:
- `components/dashboard/TodayWidget.tsx` (today's classes/assignments/tasks)
- `components/dashboard/WeekWidget.tsx` (weekly schedule grid + assignments overlay)
- `components/dashboard/UpcomingWidget.tsx` (next N assignments)
- `components/dashboard/HabitsWidget.tsx` (keep placeholder)

**Acceptance**: No mock data; loading/empty states

---

### T-06: Quick Add Minimal Parser + Wiring
**Files**:
- `lib/quickAdd.ts`: parse(text) -> {type: 'assignment'|'task', data}
- `components/dashboard/QuickAddDialog.tsx`: integrate; preview summary if ambiguous; toast; revalidate

**Rules**:
- Type by keywords (hw|assignment|project|exam => assignment; else task)
- Course token: "CSC 365" or "[CSC365]"
- Due: "due fri 5pm", "tomorrow", "8/15 17:00"
- Priority: p1|p2|p3 or ! => p1

**Acceptance**: Typical inputs saved correctly

---

### T-07: UX Polish – Toasts, Errors, Skeletons
**Files**: Ensure sonner/toast usage; Suspense/skeletons; route-level error boundaries

**Acceptance**: Inline validation; consistent success/error toasts

---

### T-08: Remove Mocks and Cleanup
**Files**: Remove or gate `lib/data/courses.ts` and other samples

**Acceptance**: No mock references in app paths

---

### T-09: Tests and CI Smoke
**Files**:
- `tests/unit/quickAdd.test.ts`
- `tests/unit/validation.test.ts`
- `tests/integration/actions.test.ts` (Node supabase client; test user)
- `playwright/smoke.spec.ts` (login -> create course -> add assignment -> quick-add -> complete task)
- `package.json` scripts: test, test:e2e

**Acceptance**: Unit + smoke pass locally (CI optional now)

---

### T-10: Deploy Config
**Files**: 
- `vercel.json`
- `.env.local.example`
- `README.md` updates
- `CURRENT_STATUS.md`

**Acceptance**: Preview deploy working; core flows validated with production Supabase

## Interfaces

### Course
```typescript
{
  id: string
  user_id: string
  code: string
  name: string
  color: string
  meeting_days: number[]
  start_time: string
  end_time: string
  semester: string
  created_at: string
  updated_at: string
  deleted_at: string | null
}
```

### Assignment
```typescript
{
  id: string
  user_id: string
  course_id: string | null
  title: string
  description?: string
  due_at: string // UTC
  status: 'not_started' | 'in_progress' | 'done'
  priority: 'low' | 'medium' | 'high'
  type: 'homework' | 'project' | 'exam' | 'quiz' | 'reading'
  created_at: string
  updated_at: string
  deleted_at: string | null
}
```

### Task
```typescript
{
  id: string
  user_id: string
  course_id: string | null
  title: string
  notes?: string
  due_at?: string | null // UTC
  priority: 'low' | 'medium' | 'high'
  completed_at?: string | null
  created_at: string
  updated_at: string
  deleted_at: string | null
}
```

## Agent Prompts per Ticket

### T-01: DB Hardening
"Update supabase/schema.sql to add audit fields (created_at, updated_at, deleted_at) to courses, assignments, tasks; enums assignment_status (not_started, in_progress, done), priority (low, medium, high), assignment_type (homework, project, exam, quiz, reading); unique (user_id, course_code, semester); indexes on (user_id), (due_at). Update RLS to user_id = auth.uid(). Provide SQL diff."

### T-02: Courses Actions
"Create app/(app)/courses/actions.ts with server actions (createCourse, updateCourse, deleteCourse) using supabase server client and zod courseSchema. Return form state; use revalidatePath('/courses')."

### T-02: Courses UI
"Build components/courses/CourseForm.tsx and CourseCard.tsx; modify app/(app)/courses/page.tsx to RSC fetch list, render cards + form, add Suspense skeleton and empty state."

### T-03: Assignments
"Implement app/(app)/assignments/actions.ts (CRUD + toggleComplete). Create components/assignments/AssignmentForm.tsx and AssignmentList.tsx. Modify app/(app)/assignments/page.tsx to support filters by status/course and sort by due_at."

### T-04: Tasks
"Implement app/(app)/tasks/actions.ts (CRUD + toggleComplete). Add components/tasks/TaskForm.tsx and TaskList.tsx. Render tasks in dashboard preview."

### T-05: Dashboard Data
"Replace TodayWidget, WeekWidget, UpcomingWidget to query Supabase via RSC; add Suspense skeletons and empty states."

### T-06: Quick Add
"Create lib/quickAdd.ts with minimal parsing rules; wire components/dashboard/QuickAddDialog.tsx to use parser and call createAssignment/createTask; add preview on ambiguous; toast and revalidate."

### T-07: UX Polish
"Ensure all forms show inline validation; add toasts on success/error; route-level error boundaries; skeletons for lists."

### T-08: Cleanup
"Remove lib/data/courses.ts usage and other mock references; delete if unused; grep 'mock|sample|lib/data/courses' to confirm."

### T-09: Tests
"Add tests/unit for quickAdd and zod; tests/integration for server actions with test user; playwright/smoke.spec.ts for core flow. Update package scripts."

### T-10: Deploy
"Configure vercel.json and envs; update README and CURRENT_STATUS; run preview deploy and validate core flows."

## Risks and Mitigations

| Risk | Mitigation |
|------|------------|
| RLS blocking writes | Test each action with anon auth; refine policies |
| Timezone issues | Store UTC, format client-side with date-fns |
| Overfetch on dashboard | Limit fields and rows; ensure indexes |
| Parser misclassification | Add confirmation preview when ambiguous |

## Definition of Done (M1)

- [ ] CRUD for courses, assignments, tasks via server actions
- [ ] Dashboard uses real data only
- [ ] Quick Add works for common phrases
- [ ] Loading/error/toasts everywhere
- [ ] No mock data remains
- [ ] Local tests and smoke scenario pass

## Architecture Decisions

### Server Actions + RSC (Chosen)
- **Pros**: Type safety, less boilerplate, built-in auth, optimized for Next.js 15
- **Cons**: Not API-first, harder for external consumers

### Alternative: API Routes
- Switch if needed for mobile app or external integrations
- Would require auth headers, more error handling

## Testing Strategy

### Unit Tests
- Zod schemas validation
- Quick Add parser edge cases
- Date utility functions

### Integration Tests
- Server actions with test user
- Database operations
- RLS policy verification

### E2E Smoke Test
1. Login with magic link
2. Create a course
3. Add an assignment
4. Use quick-add for a task
5. Mark task as complete
6. Verify dashboard updates

## Development Workflow

1. **Start with T-01**: Database changes first
2. **Build incrementally**: One ticket at a time
3. **Test as you go**: Don't accumulate untested code
4. **Commit frequently**: Small, focused commits
5. **Update status**: Check off tasks in this document

## Success Metrics

- Build time < 60 seconds
- No TypeScript errors
- All forms validate properly
- Dashboard loads in < 2 seconds
- Zero console errors in production

## Next Steps After M1

### M2 Preview (Calendar)
- Research: FullCalendar vs React Big Calendar vs custom
- Design: Month/week/day views
- Data model: Events table with recurrence rules

### M3 Preview (Habits)
- Simple habit CRUD
- Streak calculation
- Visual progress indicators
- Pomodoro timer with Web Workers

---

## Quick Reference

### Commands
```bash
npm run dev          # Start development
npm run build        # Build for production
npm run test         # Run unit tests
npm run test:e2e     # Run Playwright tests
```

### Key Files
- `supabase/schema.sql` - Database schema
- `lib/types.ts` - TypeScript interfaces
- `lib/validation.ts` - Zod schemas
- `app/(app)/*/actions.ts` - Server actions
- `components/*` - UI components

### Environment Variables
```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY= (optional)
```

---

*This plan is ready for driver agents. Start with T-01 and proceed sequentially.*