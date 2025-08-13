'use server'

import { createClient } from '@/lib/supabase/server'
import { CourseSchema } from '@/lib/validation'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import type { Course } from '@/lib/types'

// Form state type for server actions
export type FormState = {
  success?: boolean
  error?: string
  data?: unknown
}

// Create a new course
export async function createCourse(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return { error: 'You must be logged in to create a course' }
    }

    // Parse form data
    const rawData = {
      code: formData.get('code'),
      name: formData.get('name'),
      color: formData.get('color') || '#3b82f6',
      location: formData.get('location') || undefined,
      semester: formData.get('semester'),
      start_time: formData.get('start_time') || undefined,
      end_time: formData.get('end_time') || undefined,
      meeting_days: formData.getAll('meeting_days').map(d => parseInt(d as string)).filter(d => !isNaN(d)),
      professor: {
        name: formData.get('professor_name') || undefined,
        email: formData.get('professor_email') || undefined,
        office: formData.get('professor_office') || undefined,
        office_hours: formData.get('professor_office_hours') || undefined,
      }
    }

    // Validate with Zod
    const validatedData = CourseSchema.parse(rawData)

    // Insert into database
    const { data, error } = await supabase
      .from('courses')
      .insert({
        user_id: user.id,
        code: validatedData.code,
        name: validatedData.name,
        color: validatedData.color,
        location: validatedData.location,
        semester: validatedData.semester,
        start_time: validatedData.start_time,
        end_time: validatedData.end_time,
        meeting_days: validatedData.meeting_days,
        professor: validatedData.professor,
      })
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return { error: error.message }
    }

    // Revalidate the courses page
    revalidatePath('/courses')
    revalidatePath('/dashboard')

    return { 
      success: true, 
      data,
    }
  } catch (error) {
    console.error('Create course error:', error)
    
    if (error instanceof z.ZodError) {
      const firstError = error.issues[0]
      return { error: firstError.message }
    }
    
    return { error: 'Failed to create course' }
  }
}

// Update an existing course
export async function updateCourse(
  courseId: string,
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return { error: 'You must be logged in to update a course' }
    }

    // Parse form data
    const rawData = {
      code: formData.get('code'),
      name: formData.get('name'),
      color: formData.get('color') || '#3b82f6',
      location: formData.get('location') || undefined,
      semester: formData.get('semester'),
      start_time: formData.get('start_time') || undefined,
      end_time: formData.get('end_time') || undefined,
      meeting_days: formData.getAll('meeting_days').map(d => parseInt(d as string)).filter(d => !isNaN(d)),
      professor: {
        name: formData.get('professor_name') || undefined,
        email: formData.get('professor_email') || undefined,
        office: formData.get('professor_office') || undefined,
        office_hours: formData.get('professor_office_hours') || undefined,
      }
    }

    // Validate with Zod
    const validatedData = CourseSchema.parse(rawData)

    // Update in database
    const { data, error } = await supabase
      .from('courses')
      .update({
        code: validatedData.code,
        name: validatedData.name,
        color: validatedData.color,
        location: validatedData.location,
        semester: validatedData.semester,
        start_time: validatedData.start_time,
        end_time: validatedData.end_time,
        meeting_days: validatedData.meeting_days,
        professor: validatedData.professor,
      })
      .eq('id', courseId)
      .eq('user_id', user.id) // Ensure user owns the course
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return { error: error.message }
    }

    if (!data) {
      return { error: 'Course not found or you do not have permission to update it' }
    }

    // Revalidate the courses page
    revalidatePath('/courses')
    revalidatePath('/dashboard')

    return { 
      success: true, 
      data,
    }
  } catch (error) {
    console.error('Update course error:', error)
    
    if (error instanceof z.ZodError) {
      const firstError = error.issues[0]
      return { error: firstError.message }
    }
    
    return { error: 'Failed to update course' }
  }
}

// Delete a course (soft delete)
export async function deleteCourse(courseId: string): Promise<FormState> {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return { error: 'You must be logged in to delete a course' }
    }

    // Soft delete by setting deleted_at
    const { data, error } = await supabase
      .from('courses')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', courseId)
      .eq('user_id', user.id) // Ensure user owns the course
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return { error: error.message }
    }

    if (!data) {
      return { error: 'Course not found or you do not have permission to delete it' }
    }

    // Revalidate the courses page
    revalidatePath('/courses')
    revalidatePath('/dashboard')

    return { 
      success: true,
      data,
    }
  } catch (error) {
    console.error('Delete course error:', error)
    return { error: 'Failed to delete course' }
  }
}

// Get all courses for the current user
export async function getCourses(): Promise<Course[]> {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return []
    }

    // Fetch courses (RLS will filter by user_id and exclude soft-deleted)
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .order('semester', { ascending: false })
      .order('code', { ascending: true })

    if (error) {
      console.error('Database error:', error)
      return []
    }

    return data || []
  } catch (error) {
    console.error('Get courses error:', error)
    return []
  }
}

// Get a single course by ID
export async function getCourse(courseId: string): Promise<Course | null> {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return null
    }

    // Fetch course
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('id', courseId)
      .single()

    if (error) {
      console.error('Database error:', error)
      return null
    }

    return data
  } catch (error) {
    console.error('Get course error:', error)
    return null
  }
}