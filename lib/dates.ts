import { format, parseISO, startOfDay, endOfDay, startOfWeek, endOfWeek, isToday, isTomorrow, isThisWeek, isPast, addDays } from 'date-fns'

export function formatDate(date: string | Date, formatStr: string = 'MMM d, yyyy'): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date
  return format(dateObj, formatStr)
}

export function formatTime(date: string | Date): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date
  return format(dateObj, 'h:mm a')
}

export function formatDateTime(date: string | Date): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date
  return format(dateObj, 'MMM d, yyyy h:mm a')
}

export function getRelativeDate(date: string | Date): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date
  
  if (isToday(dateObj)) return 'Today'
  if (isTomorrow(dateObj)) return 'Tomorrow'
  if (isPast(dateObj)) return 'Overdue'
  if (isThisWeek(dateObj)) return format(dateObj, 'EEEE')
  
  return formatDate(dateObj)
}

export function getTodayRange() {
  const now = new Date()
  return {
    start: startOfDay(now).toISOString(),
    end: endOfDay(now).toISOString()
  }
}

export function getThisWeekRange() {
  const now = new Date()
  return {
    start: startOfWeek(now, { weekStartsOn: 0 }).toISOString(), // Sunday
    end: endOfWeek(now, { weekStartsOn: 0 }).toISOString()
  }
}

export function getUpcomingRange(days: number = 7) {
  const now = new Date()
  return {
    start: now.toISOString(),
    end: addDays(now, days).toISOString()
  }
}

export function isOverdue(date: string | Date): boolean {
  const dateObj = typeof date === 'string' ? parseISO(date) : date
  return isPast(dateObj) && !isToday(dateObj)
}

export function isDueSoon(date: string | Date, hoursThreshold: number = 24): boolean {
  const dateObj = typeof date === 'string' ? parseISO(date) : date
  const now = new Date()
  const diffMs = dateObj.getTime() - now.getTime()
  const diffHours = diffMs / (1000 * 60 * 60)
  
  return diffHours > 0 && diffHours <= hoursThreshold
}

export function getDayName(dayIndex: number): string {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  return days[dayIndex] || ''
}

export function getDayAbbr(dayIndex: number): string {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  return days[dayIndex] || ''
}

// Parse natural language dates (basic implementation)
export function parseNaturalDate(input: string): Date | null {
  const now = new Date()
  const lowerInput = input.toLowerCase().trim()
  
  // Today, tomorrow
  if (lowerInput === 'today') return now
  if (lowerInput === 'tomorrow') return addDays(now, 1)
  
  // Days of week
  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
  const dayIndex = dayNames.findIndex(day => lowerInput.includes(day))
  if (dayIndex !== -1) {
    const currentDay = now.getDay()
    const daysUntil = (dayIndex - currentDay + 7) % 7 || 7 // Next occurrence
    return addDays(now, daysUntil)
  }
  
  // Try to parse as ISO date
  try {
    const parsed = parseISO(input)
    if (!isNaN(parsed.getTime())) return parsed
  } catch {
    // Ignore parsing errors
  }
  
  return null
}