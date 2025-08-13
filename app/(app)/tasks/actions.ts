'use server'

import { createClient } from '@/lib/supabase/server'
import { TaskSchema } from '@/lib/validation'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import type { Task, Course } from '@/lib/types'

// Form state type for server actions
export type FormState = {
  success?: boolean
  error?: string
  data?: unknown
}

// Create a new task
export async function createTask(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return { error: 'You must be logged in to create a task' }
    }

    // Parse form data
    const rawData = {
      course_id: formData.get('course_id') || null,
      title: formData.get('title'),
      notes: formData.get('notes') || undefined,
      due_at: formData.get('due_at') || null,
      priority: formData.get('priority') || 'medium',
      tags: formData.get('tags') ? (formData.get('tags') as string).split(',').map(t => t.trim()).filter(Boolean) : [],
    }

    // Validate with Zod
    const validatedData = TaskSchema.parse(rawData)

    // Insert into database
    const { data, error } = await supabase
      .from('tasks')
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
    revalidatePath('/dashboard')

    return { 
      success: true, 
      data,
    }
  } catch (error) {
    console.error('Create task error:', error)
    
    if (error instanceof z.ZodError) {
      const firstError = error.issues[0]
      return { error: firstError.message }
    }
    
    return { error: 'Failed to create task' }
  }
}

// Update an existing task
export async function updateTask(
  taskId: string,
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return { error: 'You must be logged in to update a task' }
    }

    // Parse form data
    const rawData = {
      course_id: formData.get('course_id') || null,
      title: formData.get('title'),
      notes: formData.get('notes') || undefined,
      due_at: formData.get('due_at') || null,
      priority: formData.get('priority') || 'medium',
      tags: formData.get('tags') ? (formData.get('tags') as string).split(',').map(t => t.trim()).filter(Boolean) : [],
    }

    // Validate with Zod
    const validatedData = TaskSchema.parse(rawData)

    // Update in database
    const { data, error } = await supabase
      .from('tasks')
      .update(validatedData)
      .eq('id', taskId)
      .eq('user_id', user.id) // Ensure user owns the task
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return { error: error.message }
    }

    if (!data) {
      return { error: 'Task not found or you do not have permission to update it' }
    }

    // Revalidate pages
    revalidatePath('/dashboard')

    return { 
      success: true, 
      data,
    }
  } catch (error) {
    console.error('Update task error:', error)
    
    if (error instanceof z.ZodError) {
      const firstError = error.issues[0]
      return { error: firstError.message }
    }
    
    return { error: 'Failed to update task' }
  }
}

// Delete a task (soft delete)
export async function deleteTask(taskId: string): Promise<FormState> {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return { error: 'You must be logged in to delete a task' }
    }

    // Soft delete by setting deleted_at
    const { data, error } = await supabase
      .from('tasks')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', taskId)
      .eq('user_id', user.id) // Ensure user owns the task
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return { error: error.message }
    }

    if (!data) {
      return { error: 'Task not found or you do not have permission to delete it' }
    }

    // Revalidate pages
    revalidatePath('/dashboard')

    return { 
      success: true,
      data,
    }
  } catch (error) {
    console.error('Delete task error:', error)
    return { error: 'Failed to delete task' }
  }
}

// Toggle task completion
export async function toggleTaskComplete(taskId: string): Promise<FormState> {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return { error: 'You must be logged in to update task' }
    }

    // First, get the current task to check its status
    const { data: currentTask, error: fetchError } = await supabase
      .from('tasks')
      .select('completed_at')
      .eq('id', taskId)
      .eq('user_id', user.id)
      .single()

    if (fetchError || !currentTask) {
      return { error: 'Task not found' }
    }

    // Toggle the completed_at field
    const newCompletedAt = currentTask.completed_at ? null : new Date().toISOString()

    // Update the task
    const { data, error } = await supabase
      .from('tasks')
      .update({ completed_at: newCompletedAt })
      .eq('id', taskId)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return { error: error.message }
    }

    // Revalidate pages
    revalidatePath('/dashboard')

    return { 
      success: true,
      data,
    }
  } catch (error) {
    console.error('Toggle task complete error:', error)
    return { error: 'Failed to update task' }
  }
}

// Get all tasks for the current user with optional filters
export async function getTasks(filters?: {
  completed?: boolean
  course_id?: string
  priority?: 'low' | 'medium' | 'high'
}): Promise<(Task & { course?: Course })[]> {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return []
    }

    // Build query
    let query = supabase
      .from('tasks')
      .select(`
        *,
        course:courses(*)
      `)
      .order('due_at', { ascending: true, nullsFirst: false })
      .order('created_at', { ascending: false })

    // Apply filters
    if (filters?.completed !== undefined) {
      if (filters.completed) {
        query = query.not('completed_at', 'is', null)
      } else {
        query = query.is('completed_at', null)
      }
    }
    if (filters?.course_id) {
      query = query.eq('course_id', filters.course_id)
    }
    if (filters?.priority) {
      query = query.eq('priority', filters.priority)
    }

    const { data, error } = await query

    if (error) {
      console.error('Database error:', error)
      return []
    }

    return data || []
  } catch (error) {
    console.error('Get tasks error:', error)
    return []
  }
}

// Get a single task by ID
export async function getTask(taskId: string): Promise<(Task & { course?: Course }) | null> {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return null
    }

    // Fetch task with course
    const { data, error } = await supabase
      .from('tasks')
      .select(`
        *,
        course:courses(*)
      `)
      .eq('id', taskId)
      .single()

    if (error) {
      console.error('Database error:', error)
      return null
    }

    return data
  } catch (error) {
    console.error('Get task error:', error)
    return null
  }
}

// Get today's tasks
export async function getTodayTasks(): Promise<(Task & { course?: Course })[]> {
  try {
    const supabase = await createClient()
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return []
    }

    // Get start and end of today
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    // Fetch tasks due today or overdue incomplete tasks
    const { data, error } = await supabase
      .from('tasks')
      .select(`
        *,
        course:courses(*)
      `)
      .is('completed_at', null)
      .or(`due_at.gte.${today.toISOString()},due_at.lt.${tomorrow.toISOString()},due_at.lt.${today.toISOString()}`)
      .order('due_at', { ascending: true, nullsFirst: false })
      .order('priority', { ascending: false })

    if (error) {
      console.error('Database error:', error)
      return []
    }

    return data || []
  } catch (error) {
    console.error('Get today tasks error:', error)
    return []
  }
}