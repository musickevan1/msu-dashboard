-- M1 Database Hardening Migration
-- This migration updates the schema for M1 requirements

-- Drop existing types if they exist (to recreate with correct values)
DROP TYPE IF EXISTS assignment_status CASCADE;
DROP TYPE IF EXISTS priority CASCADE;
DROP TYPE IF EXISTS assignment_type CASCADE;

-- Create new enums per M1 requirements
CREATE TYPE assignment_status AS ENUM ('not_started', 'in_progress', 'done');
CREATE TYPE priority AS ENUM ('low', 'medium', 'high');
CREATE TYPE assignment_type AS ENUM ('homework', 'project', 'exam', 'quiz', 'reading');

-- Add deleted_at to all tables
ALTER TABLE courses ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE assignments ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE events ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE habits ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE study_sessions ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE notes ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE widget_configs ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

-- Update courses table structure
ALTER TABLE courses 
  ALTER COLUMN term TYPE TEXT,
  ADD COLUMN IF NOT EXISTS semester TEXT,
  ADD COLUMN IF NOT EXISTS start_time TIME,
  ADD COLUMN IF NOT EXISTS end_time TIME;

-- Migrate term to semester if needed
UPDATE courses SET semester = term WHERE semester IS NULL;

-- Add unique constraint for courses
ALTER TABLE courses ADD CONSTRAINT unique_user_course_semester 
  UNIQUE (user_id, code, semester);

-- Update assignments table to use new enums
ALTER TABLE assignments 
  DROP COLUMN IF EXISTS status CASCADE,
  ADD COLUMN status assignment_status DEFAULT 'not_started',
  DROP COLUMN IF EXISTS priority CASCADE,
  ADD COLUMN priority priority DEFAULT 'medium',
  DROP COLUMN IF EXISTS type CASCADE,
  ADD COLUMN type assignment_type NOT NULL DEFAULT 'homework',
  ADD COLUMN IF NOT EXISTS description TEXT;

-- Update tasks table structure
ALTER TABLE tasks
  DROP COLUMN IF EXISTS status CASCADE,
  DROP COLUMN IF EXISTS priority CASCADE,
  ADD COLUMN priority priority DEFAULT 'medium',
  ADD COLUMN IF NOT EXISTS notes TEXT,
  ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;

-- Drop assignment_id from tasks (not in M1 spec)
ALTER TABLE tasks DROP COLUMN IF EXISTS assignment_id;

-- Create additional indexes for performance
CREATE INDEX IF NOT EXISTS idx_courses_code ON courses(code);
CREATE INDEX IF NOT EXISTS idx_courses_semester ON courses(semester);
CREATE INDEX IF NOT EXISTS idx_assignments_status ON assignments(status);
CREATE INDEX IF NOT EXISTS idx_assignments_priority ON assignments(priority);
CREATE INDEX IF NOT EXISTS idx_tasks_course_id ON tasks(course_id);
CREATE INDEX IF NOT EXISTS idx_tasks_completed_at ON tasks(completed_at);

-- Update RLS policies to include deleted_at checks
-- Drop existing policies first
DROP POLICY IF EXISTS "Users can view own courses" ON courses;
DROP POLICY IF EXISTS "Users can view own assignments" ON assignments;
DROP POLICY IF EXISTS "Users can view own tasks" ON tasks;
DROP POLICY IF EXISTS "Users can view own events" ON events;
DROP POLICY IF EXISTS "Users can view own habits" ON habits;
DROP POLICY IF EXISTS "Users can view own study_sessions" ON study_sessions;
DROP POLICY IF EXISTS "Users can view own notes" ON notes;
DROP POLICY IF EXISTS "Users can view own widget_configs" ON widget_configs;

-- Recreate SELECT policies with deleted_at check
CREATE POLICY "Users can view own courses" ON courses 
  FOR SELECT USING (auth.uid() = user_id AND deleted_at IS NULL);
  
CREATE POLICY "Users can view own assignments" ON assignments 
  FOR SELECT USING (auth.uid() = user_id AND deleted_at IS NULL);
  
CREATE POLICY "Users can view own tasks" ON tasks 
  FOR SELECT USING (auth.uid() = user_id AND deleted_at IS NULL);
  
CREATE POLICY "Users can view own events" ON events 
  FOR SELECT USING (auth.uid() = user_id AND deleted_at IS NULL);
  
CREATE POLICY "Users can view own habits" ON habits 
  FOR SELECT USING (auth.uid() = user_id AND deleted_at IS NULL);
  
CREATE POLICY "Users can view own study_sessions" ON study_sessions 
  FOR SELECT USING (auth.uid() = user_id AND deleted_at IS NULL);
  
CREATE POLICY "Users can view own notes" ON notes 
  FOR SELECT USING (auth.uid() = user_id AND deleted_at IS NULL);
  
CREATE POLICY "Users can view own widget_configs" ON widget_configs 
  FOR SELECT USING (auth.uid() = user_id AND deleted_at IS NULL);

-- Add function to handle soft deletes
CREATE OR REPLACE FUNCTION soft_delete()
RETURNS TRIGGER AS $$
BEGIN
  -- Instead of actually deleting, set deleted_at
  UPDATE 
    TG_TABLE_NAME 
  SET 
    deleted_at = NOW(),
    updated_at = NOW()
  WHERE 
    id = OLD.id;
  
  -- Prevent the actual deletion
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Note: Soft delete triggers would be added per table if needed
-- For now, we'll handle soft deletes in the application layer

-- Add comment documentation
COMMENT ON COLUMN courses.deleted_at IS 'Soft delete timestamp';
COMMENT ON COLUMN assignments.deleted_at IS 'Soft delete timestamp';
COMMENT ON COLUMN tasks.deleted_at IS 'Soft delete timestamp';
COMMENT ON COLUMN assignments.status IS 'Assignment completion status';
COMMENT ON COLUMN assignments.priority IS 'Assignment priority level';
COMMENT ON COLUMN assignments.type IS 'Type of assignment';
COMMENT ON COLUMN tasks.completed_at IS 'Timestamp when task was completed';