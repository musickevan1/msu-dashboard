-- Enhanced Events Schema for Calendar Functionality
-- This extends the existing events table with calendar-specific features

-- Create event types enum
CREATE TYPE event_type AS ENUM ('personal', 'class', 'assignment', 'study', 'meeting', 'other');

-- Create recurrence pattern enum
CREATE TYPE recurrence_type AS ENUM ('none', 'daily', 'weekly', 'monthly', 'yearly');

-- Enhanced Events table with calendar features
DROP TABLE IF EXISTS events CASCADE;
CREATE TABLE events (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Basic event info
    title TEXT NOT NULL,
    description TEXT,
    location TEXT,
    
    -- Timing
    start_at TIMESTAMPTZ NOT NULL,
    end_at TIMESTAMPTZ NOT NULL,
    all_day BOOLEAN DEFAULT FALSE,
    
    -- Visual and categorization
    color TEXT DEFAULT '#3b82f6',
    type event_type DEFAULT 'personal',
    
    -- Relationships
    course_id UUID REFERENCES courses(id) ON DELETE SET NULL,
    assignment_id UUID REFERENCES assignments(id) ON DELETE SET NULL,
    
    -- Recurrence
    recurrence_type recurrence_type DEFAULT 'none',
    recurrence_rule JSONB, -- Store RRULE-like data
    recurrence_end_date TIMESTAMPTZ,
    parent_event_id UUID REFERENCES events(id) ON DELETE CASCADE, -- For recurring event instances
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ NULL
);

-- Create indexes for better performance
CREATE INDEX idx_events_user_id ON events(user_id);
CREATE INDEX idx_events_user_active ON events(user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_events_start_at ON events(start_at);
CREATE INDEX idx_events_date_range ON events(start_at, end_at);
CREATE INDEX idx_events_course_id ON events(course_id);
CREATE INDEX idx_events_assignment_id ON events(assignment_id);
CREATE INDEX idx_events_recurrence ON events(recurrence_type) WHERE recurrence_type != 'none';
CREATE INDEX idx_events_parent ON events(parent_event_id);

-- Enable Row Level Security
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view own events" ON events FOR SELECT USING (auth.uid() = user_id AND deleted_at IS NULL);
CREATE POLICY "Users can insert own events" ON events FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own events" ON events FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own events" ON events FOR DELETE USING (auth.uid() = user_id);

-- Create trigger for updated_at
CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON events FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Sample recurrence rule structure (JSONB):
-- {
--   "frequency": "weekly",
--   "interval": 1,
--   "byWeekDay": [1, 3, 5], -- Monday, Wednesday, Friday
--   "count": 10, -- or "until": "2025-12-31T23:59:59Z"
--   "exceptions": ["2025-11-28T10:00:00Z"] -- Skip Thanksgiving
-- }

-- Function to generate recurring event instances
CREATE OR REPLACE FUNCTION generate_recurring_events(
    parent_id UUID,
    start_date TIMESTAMPTZ,
    end_date TIMESTAMPTZ
) RETURNS TABLE (
    instance_start TIMESTAMPTZ,
    instance_end TIMESTAMPTZ
) AS $$
DECLARE
    parent_event RECORD;
    rule JSONB;
    current_date TIMESTAMPTZ;
    event_duration INTERVAL;
    instance_count INTEGER := 0;
    max_instances INTEGER := 100; -- Safety limit
BEGIN
    -- Get parent event details
    SELECT * INTO parent_event FROM events WHERE id = parent_id;
    
    IF NOT FOUND OR parent_event.recurrence_type = 'none' THEN
        RETURN;
    END IF;
    
    rule := parent_event.recurrence_rule;
    event_duration := parent_event.end_at - parent_event.start_at;
    current_date := parent_event.start_at;
    
    -- Generate instances based on recurrence type
    WHILE current_date <= COALESCE(parent_event.recurrence_end_date, end_date) 
          AND current_date <= end_date 
          AND instance_count < max_instances LOOP
        
        IF current_date >= start_date THEN
            instance_start := current_date;
            instance_end := current_date + event_duration;
            RETURN NEXT;
        END IF;
        
        -- Calculate next occurrence
        CASE parent_event.recurrence_type
            WHEN 'daily' THEN
                current_date := current_date + (COALESCE((rule->>'interval')::INTEGER, 1) || ' days')::INTERVAL;
            WHEN 'weekly' THEN
                current_date := current_date + (COALESCE((rule->>'interval')::INTEGER, 1) * 7 || ' days')::INTERVAL;
            WHEN 'monthly' THEN
                current_date := current_date + (COALESCE((rule->>'interval')::INTEGER, 1) || ' months')::INTERVAL;
            WHEN 'yearly' THEN
                current_date := current_date + (COALESCE((rule->>'interval')::INTEGER, 1) || ' years')::INTERVAL;
            ELSE
                EXIT; -- Unknown recurrence type
        END CASE;
        
        instance_count := instance_count + 1;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- View for calendar events with expanded recurring instances
CREATE OR REPLACE VIEW calendar_events AS
WITH RECURSIVE event_instances AS (
    -- Base events (non-recurring and recurring parents)
    SELECT 
        id,
        user_id,
        title,
        description,
        location,
        start_at,
        end_at,
        all_day,
        color,
        type,
        course_id,
        assignment_id,
        recurrence_type,
        parent_event_id,
        created_at,
        updated_at,
        FALSE as is_recurring_instance
    FROM events 
    WHERE deleted_at IS NULL 
      AND (recurrence_type = 'none' OR parent_event_id IS NULL)
    
    UNION ALL
    
    -- Recurring event instances (simplified - in practice, you'd use the function above)
    SELECT 
        gen_random_uuid() as id,
        e.user_id,
        e.title,
        e.description,
        e.location,
        e.start_at + (n.n * INTERVAL '1 week') as start_at, -- Weekly example
        e.end_at + (n.n * INTERVAL '1 week') as end_at,
        e.all_day,
        e.color,
        e.type,
        e.course_id,
        e.assignment_id,
        e.recurrence_type,
        e.id as parent_event_id,
        e.created_at,
        e.updated_at,
        TRUE as is_recurring_instance
    FROM events e
    CROSS JOIN generate_series(1, 52) as n(n) -- Generate up to 52 weeks
    WHERE e.deleted_at IS NULL 
      AND e.recurrence_type = 'weekly'
      AND e.parent_event_id IS NULL
      AND e.start_at + (n.n * INTERVAL '1 week') <= COALESCE(e.recurrence_end_date, NOW() + INTERVAL '1 year')
)
SELECT * FROM event_instances;

-- Grant permissions on the view
GRANT SELECT ON calendar_events TO authenticated;