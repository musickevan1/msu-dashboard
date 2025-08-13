import { addDays, nextMonday, nextTuesday, nextWednesday, nextThursday, nextFriday, nextSaturday, nextSunday, setHours, setMinutes } from 'date-fns'

export type QuickAddType = 'assignment' | 'task'

export interface QuickAddResult {
  type: QuickAddType
  data: {
    title: string
    course_code?: string
    due_at?: string
    priority: 'low' | 'medium' | 'high'
    type?: 'homework' | 'project' | 'exam' | 'quiz' | 'reading'
    description?: string
  }
  confidence: 'high' | 'medium' | 'low'
  interpretation: string
}

// Keywords that indicate assignment types
const ASSIGNMENT_KEYWORDS = {
  homework: ['hw', 'homework', 'assignment', 'problem set', 'pset'],
  project: ['project', 'presentation', 'report'],
  exam: ['exam', 'test', 'midterm', 'final'],
  quiz: ['quiz'],
  reading: ['reading', 'read', 'chapter']
}

// Keywords that strongly indicate an assignment vs a task
const ASSIGNMENT_INDICATORS = [
  'hw', 'homework', 'assignment', 'project', 'exam', 
  'quiz', 'test', 'midterm', 'final', 'lab', 'paper',
  'essay', 'presentation', 'report'
]

// Priority indicators
const PRIORITY_INDICATORS = {
  high: ['!', 'urgent', 'important', 'asap', 'p1', 'high priority', 'critical'],
  medium: ['p2', 'medium priority'],
  low: ['p3', 'low priority', 'whenever']
}

// Day name mappings
const DAY_MAPPINGS: Record<string, (date: Date) => Date> = {
  'monday': (date) => nextMonday(date),
  'mon': (date) => nextMonday(date),
  'tuesday': (date) => nextTuesday(date),
  'tue': (date) => nextTuesday(date),
  'tues': (date) => nextTuesday(date),
  'wednesday': (date) => nextWednesday(date),
  'wed': (date) => nextWednesday(date),
  'thursday': (date) => nextThursday(date),
  'thu': (date) => nextThursday(date),
  'thur': (date) => nextThursday(date),
  'thurs': (date) => nextThursday(date),
  'friday': (date) => nextFriday(date),
  'fri': (date) => nextFriday(date),
  'saturday': (date) => nextSaturday(date),
  'sat': (date) => nextSaturday(date),
  'sunday': (date) => nextSunday(date),
  'sun': (date) => nextSunday(date)
}

export function parseQuickAdd(input: string): QuickAddResult {
  const originalInput = input
  let text = input.toLowerCase()
  
  // Initialize result
  const result: QuickAddResult = {
    type: 'task',
    data: {
      title: '',
      priority: 'medium'
    },
    confidence: 'high',
    interpretation: ''
  }
  
  // Extract course code (e.g., "CSC 365" or "[CSC365]" or "csc365")
  const coursePattern = /\[?([A-Z]{2,4})\s*(\d{3})\]?/gi
  const courseMatch = originalInput.match(coursePattern)
  if (courseMatch) {
    result.data.course_code = courseMatch[0].replace(/[\[\]]/g, '').toUpperCase().replace(/\s+/, ' ')
    // Remove course code from text for further parsing
    text = text.replace(coursePattern, '').trim()
  }
  
  // Detect priority
  for (const [level, indicators] of Object.entries(PRIORITY_INDICATORS)) {
    if (indicators.some(indicator => text.includes(indicator))) {
      result.data.priority = level as 'low' | 'medium' | 'high'
      // Remove priority indicators from text
      indicators.forEach(indicator => {
        text = text.replace(new RegExp(indicator, 'gi'), '')
      })
      break
    }
  }
  
  // Parse due date/time
  const { dueDate, remainingText } = parseDueDate(text)
  if (dueDate) {
    result.data.due_at = dueDate.toISOString()
    text = remainingText
  }
  
  // Determine if it's an assignment or task
  const isAssignment = ASSIGNMENT_INDICATORS.some(indicator => 
    text.includes(indicator)
  )
  
  if (isAssignment) {
    result.type = 'assignment'
    
    // Determine assignment type
    for (const [type, keywords] of Object.entries(ASSIGNMENT_KEYWORDS)) {
      if (keywords.some(keyword => text.includes(keyword))) {
        result.data.type = type as 'homework' | 'project' | 'exam' | 'quiz' | 'reading'
        break
      }
    }
    
    // Default to homework if no specific type found
    if (!result.data.type) {
      result.data.type = 'homework'
    }
  }
  
  // Clean up the title (remove parsed elements)
  let title = text
    .replace(/\b(due|by|before|tomorrow|today|tonight)\b/gi, '')
    .replace(/\b(at|@)\s*\d{1,2}(:\d{2})?\s*(am|pm)?\b/gi, '')
    .replace(/\b\d{1,2}(:\d{2})?\s*(am|pm)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
  
  // If title is empty, use the original input
  if (!title) {
    title = originalInput
  }
  
  // Capitalize first letter
  result.data.title = title.charAt(0).toUpperCase() + title.slice(1)
  
  // Build interpretation string
  const interpretationParts = []
  interpretationParts.push(`Type: ${result.type === 'assignment' ? 'Assignment' : 'Task'}`)
  if (result.data.course_code) {
    interpretationParts.push(`Course: ${result.data.course_code}`)
  }
  if (result.data.due_at) {
    interpretationParts.push(`Due: ${new Date(result.data.due_at).toLocaleString()}`)
  }
  interpretationParts.push(`Priority: ${result.data.priority}`)
  if (result.type === 'assignment' && result.data.type) {
    interpretationParts.push(`Assignment Type: ${result.data.type}`)
  }
  
  result.interpretation = interpretationParts.join(' • ')
  
  // Adjust confidence based on what we parsed
  if (!result.data.course_code && !result.data.due_at) {
    result.confidence = 'low'
  } else if (!result.data.course_code || !result.data.due_at) {
    result.confidence = 'medium'
  }
  
  return result
}

function parseDueDate(text: string): { dueDate: Date | null, remainingText: string } {
  let dueDate: Date | null = null
  let remainingText = text
  
  const now = new Date()
  
  // Check for "today"
  if (/\btoday\b/i.test(text)) {
    dueDate = now
    remainingText = text.replace(/\btoday\b/gi, '')
  }
  // Check for "tomorrow"
  else if (/\btomorrow\b/i.test(text)) {
    dueDate = addDays(now, 1)
    remainingText = text.replace(/\btomorrow\b/gi, '')
  }
  // Check for "tonight"
  else if (/\btonight\b/i.test(text)) {
    dueDate = setHours(setMinutes(now, 59), 23)
    remainingText = text.replace(/\btonight\b/gi, '')
  }
  // Check for day names (e.g., "friday", "next monday")
  else {
    for (const [dayName, dayFunction] of Object.entries(DAY_MAPPINGS)) {
      const dayPattern = new RegExp(`\\b(next\\s+)?${dayName}\\b`, 'i')
      if (dayPattern.test(text)) {
        dueDate = dayFunction(now)
        remainingText = text.replace(dayPattern, '')
        break
      }
    }
  }
  
  // Parse time if date was found
  if (dueDate) {
    // Look for time patterns (e.g., "5pm", "3:30pm", "15:00")
    const timePattern = /\b(\d{1,2}):?(\d{2})?\s*(am|pm)?\b/i
    const timeMatch = remainingText.match(timePattern)
    
    if (timeMatch) {
      let hours = parseInt(timeMatch[1])
      const minutes = timeMatch[2] ? parseInt(timeMatch[2]) : 0
      const meridiem = timeMatch[3]?.toLowerCase()
      
      // Convert to 24-hour format
      if (meridiem === 'pm' && hours < 12) {
        hours += 12
      } else if (meridiem === 'am' && hours === 12) {
        hours = 0
      }
      
      dueDate = setHours(setMinutes(dueDate, minutes), hours)
      remainingText = remainingText.replace(timePattern, '')
    } else {
      // Default to end of day if no time specified
      dueDate = setHours(setMinutes(dueDate, 59), 23)
    }
  }
  
  // Clean up "due" keywords
  remainingText = remainingText.replace(/\b(due|by|before|at|@)\b/gi, '').trim()
  
  return { dueDate, remainingText }
}

// Helper function to validate and enhance parsed results
export function validateQuickAddResult(result: QuickAddResult, availableCourses: { code: string }[]): QuickAddResult {
  // If a course code was detected, validate it against available courses
  if (result.data.course_code) {
    const courseExists = availableCourses.some(
      course => course.code.toUpperCase() === result.data.course_code?.toUpperCase()
    )
    
    if (!courseExists) {
      // Course doesn't exist, lower confidence
      result.confidence = result.confidence === 'high' ? 'medium' : 'low'
      result.interpretation += ' (Course not found)'
    }
  }
  
  return result
}