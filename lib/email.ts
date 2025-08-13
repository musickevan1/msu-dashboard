import { Resend } from 'resend'
import { formatDate, formatTime } from './dates'
import type { Assignment, Task } from './types'

const resend = new Resend(process.env.RESEND_API_KEY)

export interface DailyDigestData {
  user_email: string
  today_assignments: Assignment[]
  today_tasks: Task[]
  overdue_assignments: Assignment[]
  overdue_tasks: Task[]
  due_soon_assignments: Assignment[]
  due_soon_tasks: Task[]
}

export async function sendDailyDigest(data: DailyDigestData) {
  const {
    user_email,
    today_assignments,
    today_tasks,
    overdue_assignments,
    overdue_tasks,
    due_soon_assignments,
    due_soon_tasks
  } = data

  const totalItems = today_assignments.length + today_tasks.length + 
                    overdue_assignments.length + overdue_tasks.length +
                    due_soon_assignments.length + due_soon_tasks.length

  if (totalItems === 0) {
    // Don't send empty digests
    return { success: true, message: 'No items to digest' }
  }

  const subject = getDigestSubject(overdue_assignments.length + overdue_tasks.length, totalItems)
  const html = generateDigestHTML(data)

  try {
    const result = await resend.emails.send({
      from: 'MSU Dashboard <noreply@resend.dev>',
      to: user_email,
      subject,
      html
    })

    return { success: true, result }
  } catch (error) {
    console.error('Failed to send daily digest:', error)
    return { success: false, error }
  }
}

export async function sendDueSoonNotification(
  user_email: string,
  item: Assignment | Task,
  hoursUntilDue: number
) {
  const itemType = 'course_id' in item ? 'assignment' : 'task'
  const subject = `⏰ ${item.title} due in ${Math.round(hoursUntilDue)} hours`
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #f59e0b;">⏰ Due Soon Reminder</h2>
      
      <div style="background: #fef3c7; padding: 16px; border-radius: 8px; margin: 16px 0;">
        <h3 style="margin: 0 0 8px 0; color: #92400e;">${item.title}</h3>
        <p style="margin: 0; color: #92400e;">
          <strong>Due:</strong> ${formatDate(item.due_at!)} at ${formatTime(item.due_at!)}
          <br>
          <strong>Priority:</strong> ${item.priority}
          ${itemType === 'assignment' && (item as Assignment).course ? 
            `<br><strong>Course:</strong> ${(item as Assignment).course!.name}` : ''}
        </p>
      </div>
      
      <p>Don't forget to complete this ${itemType} before the deadline!</p>
      
      <a href="http://localhost:3000/dashboard" 
         style="background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
        View Dashboard
      </a>
      
      <hr style="margin: 32px 0; border: none; border-top: 1px solid #e5e7eb;">
      <p style="color: #6b7280; font-size: 14px;">
        You're receiving this because you have notifications enabled in your MSU Dashboard.
      </p>
    </div>
  `

  try {
    const result = await resend.emails.send({
      from: 'MSU Dashboard <noreply@resend.dev>',
      to: user_email,
      subject,
      html
    })

    return { success: true, result }
  } catch (error) {
    console.error('Failed to send due soon notification:', error)
    return { success: false, error }
  }
}

function getDigestSubject(overdueCount: number, totalCount: number): string {
  if (overdueCount > 0) {
    return `🚨 ${overdueCount} overdue item${overdueCount > 1 ? 's' : ''} + ${totalCount - overdueCount} more`
  }
  
  if (totalCount === 1) {
    return '📋 1 item on your agenda today'
  }
  
  return `📋 ${totalCount} items on your agenda today`
}

function generateDigestHTML(data: DailyDigestData): string {
  const {
    today_assignments,
    today_tasks,
    overdue_assignments,
    overdue_tasks,
    due_soon_assignments,
    due_soon_tasks
  } = data

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #1f2937; border-bottom: 2px solid #3b82f6; padding-bottom: 16px;">
        📋 Your Daily Academic Digest
      </h1>
      
      ${generateOverdueSection(overdue_assignments, overdue_tasks)}
      ${generateTodaySection(today_assignments, today_tasks)}
      ${generateDueSoonSection(due_soon_assignments, due_soon_tasks)}
      
      <div style="margin: 32px 0; text-align: center;">
        <a href="http://localhost:3000/dashboard" 
           style="background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
          Open Dashboard
        </a>
      </div>
      
      <hr style="margin: 32px 0; border: none; border-top: 1px solid #e5e7eb;">
      <p style="color: #6b7280; font-size: 14px;">
        You're receiving this daily digest from your MSU Dashboard. 
        <a href="http://localhost:3000/settings" style="color: #3b82f6;">Manage notifications</a>
      </p>
    </div>
  `
}

function generateOverdueSection(assignments: Assignment[], tasks: Task[]): string {
  const items = [...assignments, ...tasks]
  if (items.length === 0) return ''

  return `
    <div style="background: #fef2f2; border-left: 4px solid #ef4444; padding: 16px; margin: 16px 0;">
      <h2 style="color: #dc2626; margin: 0 0 12px 0;">🚨 Overdue (${items.length})</h2>
      ${items.map(item => `
        <div style="margin: 8px 0; padding: 8px; background: white; border-radius: 4px;">
          <strong style="color: #dc2626;">${item.title}</strong>
          <br>
          <span style="color: #7f1d1d; font-size: 14px;">
            Was due: ${formatDate(item.due_at!)} at ${formatTime(item.due_at!)}
            ${('course_id' in item && (item as Assignment).course) ? 
              ` • ${(item as Assignment).course!.name}` : ''}
          </span>
        </div>
      `).join('')}
    </div>
  `
}

function generateTodaySection(assignments: Assignment[], tasks: Task[]): string {
  const items = [...assignments, ...tasks]
  if (items.length === 0) return ''

  return `
    <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 16px; margin: 16px 0;">
      <h2 style="color: #d97706; margin: 0 0 12px 0;">📅 Due Today (${items.length})</h2>
      ${items.map(item => `
        <div style="margin: 8px 0; padding: 8px; background: white; border-radius: 4px;">
          <strong style="color: #d97706;">${item.title}</strong>
          <br>
          <span style="color: #92400e; font-size: 14px;">
            Due: ${formatTime(item.due_at!)}
            ${('course_id' in item && (item as Assignment).course) ? 
              ` • ${(item as Assignment).course!.name}` : ''}
            • Priority: ${item.priority}
          </span>
        </div>
      `).join('')}
    </div>
  `
}

function generateDueSoonSection(assignments: Assignment[], tasks: Task[]): string {
  const items = [...assignments, ...tasks]
  if (items.length === 0) return ''

  return `
    <div style="background: #eff6ff; border-left: 4px solid #3b82f6; padding: 16px; margin: 16px 0;">
      <h2 style="color: #1d4ed8; margin: 0 0 12px 0;">⏰ Due Soon (${items.length})</h2>
      ${items.map(item => `
        <div style="margin: 8px 0; padding: 8px; background: white; border-radius: 4px;">
          <strong style="color: #1d4ed8;">${item.title}</strong>
          <br>
          <span style="color: #1e40af; font-size: 14px;">
            Due: ${formatDate(item.due_at!)} at ${formatTime(item.due_at!)}
            ${('course_id' in item && (item as Assignment).course) ? 
              ` • ${(item as Assignment).course!.name}` : ''}
          </span>
        </div>
      `).join('')}
    </div>
  `
}