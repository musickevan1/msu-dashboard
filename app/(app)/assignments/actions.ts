'use server'

import { createClient } from '@/lib/supabase/server'
import { AssignmentSchema } from '@/lib/validation'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import type { Assignment, Course } from '@/lib/types'

// Form state type for server actions
export type FormState = {
  success?: boolean
  error?: string
  data?: unknown
}

// Create a new assignment
export async function createAssignment(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return { error: 'You must be logged in to create an assignment' }
    }

    // Parse form data
    const rawData = {
      course_id: formData.get('course_id') || null,
      title: formData.get('title'),
      description: formData.get('description') || undefined,
      due_at: formData.get('due_at'),
      status: formData.get('status') || 'not_started',
      priority: formData.get('priority') || 'medium',
      type: formData.get('type'),
      weight: formData.get('weight') ? parseFloat(formData.get('weight') as string) : undefined,
      notes: formData.get('notes') || undefined,
      tags: formData.get('tags') ? (formData.get('tags') as string).split(',').map(t => t.trim()).filter(Boolean) : [],
    }

    // Validate with Zod
    const validatedData = AssignmentSchema.parse(rawData)

    // Insert into database
    const { data, error } = await supabase
      .from('assignments')
      .insert({
        user_id: user.id,
        ...validatedData,
      })
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return { error: error.message }
    }

    // Revalidate pages
    revalidatePath('/assignments')
    revalidatePath('/dashboard')

    return { 
      success: true, 
      data,
    }
  } catch (error) {
    console.error('Create assignment error:', error)
    
    if (error instanceof z.ZodError) {
      const firstError = error.issues[0]
      return { error: firstError.message }
    }
    
    return { error: 'Failed to create assignment' }
  }
}

// Update an existing assignment
export async function updateAssignment(
  assignmentId: string,
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return { error: 'You must be logged in to update an assignment' }
    }

    // Parse form data
    const rawData = {
      course_id: formData.get('course_id') || null,
      title: formData.get('title'),
      description: formData.get('description') || undefined,
      due_at: formData.get('due_at'),
      status: formData.get('status') || 'not_started',
      priority: formData.get('priority') || 'medium',
      type: formData.get('type'),
      weight: formData.get('weight') ? parseFloat(formData.get('weight') as string) : undefined,
      notes: formData.get('notes') || undefined,
      tags: formData.get('tags') ? (formData.get('tags') as string).split(',').map(t => t.trim()).filter(Boolean) : [],
    }

    // Validate with Zod
    const validatedData = AssignmentSchema.parse(rawData)

    // Update in database
    const { data, error } = await supabase
      .from('assignments')
      .update(validatedData)
      .eq('id', assignmentId)
      .eq('user_id', user.id) // Ensure user owns the assignment
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return { error: error.message }
    }

    if (!data) {
      return { error: 'Assignment not found or you do not have permission to update it' }
    }

    // Revalidate pages
    revalidatePath('/assignments')
    revalidatePath('/dashboard')

    return { 
      success: true, 
      data,
    }
  } catch (error) {
    console.error('Update assignment error:', error)
    
    if (error instanceof z.ZodError) {
      const firstError = error.issues[0]
      return { error: firstError.message }
    }
    
    return { error: 'Failed to update assignment' }
  }
}

// Delete an assignment (soft delete)
export async function deleteAssignment(assignmentId: string): Promise<FormState> {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return { error: 'You must be logged in to delete an assignment' }
    }

    // Soft delete by setting deleted_at
    const { data, error } = await supabase
      .from('assignments')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', assignmentId)
      .eq('user_id', user.id) // Ensure user owns the assignment
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return { error: error.message }
    }

    if (!data) {
      return { error: 'Assignment not found or you do not have permission to delete it' }
    }

    // Revalidate pages
    revalidatePath('/assignments')
    revalidatePath('/dashboard')

    return { 
      success: true,
      data,
    }
  } catch (error) {
    console.error('Delete assignment error:', error)
    return { error: 'Failed to delete assignment' }
  }
}

// Toggle assignment completion status
export async function toggleAssignmentStatus(
  assignmentId: string,
  currentStatus: 'not_started' | 'in_progress' | 'done'
): Promise<FormState> {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return { error: 'You must be logged in to update assignment status' }
    }

    // Determine next status
    const nextStatus = currentStatus === 'done' 
      ? 'not_started' 
      : currentStatus === 'not_started' 
        ? 'in_progress' 
        : 'done'

    // Update status
    const { data, error } = await supabase
      .from('assignments')
      .update({ status: nextStatus })
      .eq('id', assignmentId)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return { error: error.message }
    }

    if (!data) {
      return { error: 'Assignment not found or you do not have permission to update it' }
    }

    // Revalidate pages
    revalidatePath('/assignments')
    revalidatePath('/dashboard')

    return { 
      success: true,
      data,
    }
  } catch (error) {
    console.error('Toggle assignment status error:', error)
    return { error: 'Failed to update assignment status' }
  }
}

// Get all assignments for the current user with optional filters
export async function getAssignments(filters?: {
  status?: 'not_started' | 'in_progress' | 'done'
  course_id?: string
  priority?: 'low' | 'medium' | 'high'
  type?: string
}): Promise<(Assignment & { course?: Course })[]> {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return []
    }

    // Build query
    let query = supabase
      .from('assignments')
      .select(`
        *,
        course:courses(*)
      `)
      .order('due_at', { ascending: true })

    // Apply filters
    if (filters?.status) {
      query = query.eq('status', filters.status)
    }
    if (filters?.course_id) {
      query = query.eq('course_id', filters.course_id)
    }
    if (filters?.priority) {
      query = query.eq('priority', filters.priority)
    }
    if (filters?.type) {
      query = query.eq('type', filters.type)
    }

    const { data, error } = await query

    if (error) {
      console.error('Database error:', error)
      return []
    }

    return data || []
  } catch (error) {
    console.error('Get assignments error:', error)
    return []
  }
}

// Get a single assignment by ID
export async function getAssignment(assignmentId: string): Promise<(Assignment & { course?: Course }) | null> {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return null
    }

    // Fetch assignment with course
    const { data, error } = await supabase
      .from('assignments')
      .select(`
        *,
        course:courses(*)
      `)
      .eq('id', assignmentId)
      .single()

    if (error) {
      console.error('Database error:', error)
      return null
    }

    return data
  } catch (error) {
    console.error('Get assignment error:', error)
    return null
  }
}

// Get upcoming assignments (due in next 7 days)
export async function getUpcomingAssignments(): Promise<(Assignment & { course?: Course })[]> {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return []
    }

    // Calculate date range
    const now = new Date()
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

    // Fetch assignments due in the next week
    const { data, error } = await supabase
      .from('assignments')
      .select(`
        *,
        course:courses(*)
      `)
      .gte('due_at', now.toISOString())
      .lte('due_at', nextWeek.toISOString())
      .neq('status', 'done')
      .order('due_at', { ascending: true })

    if (error) {
      console.error('Database error:', error)
      return []
    }

    return data || []
  } catch (error) {
    console.error('Get upcoming assignments error:', error)
    return []
  }
}