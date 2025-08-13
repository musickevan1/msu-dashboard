'use client'

import { useState, useEffect, useActionState, useCallback } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { toast } from 'sonner'
import { parseQuickAdd, validateQuickAddResult } from '@/lib/quickAdd'
import { createAssignment } from '@/app/(app)/assignments/actions'
import { createTask } from '@/app/(app)/tasks/actions'
import { getCourses } from '@/app/(app)/courses/actions'
import { Sparkles, AlertCircle, CheckCircle } from 'lucide-react'

interface QuickAddDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function QuickAddDialog({ open, onOpenChange }: QuickAddDialogProps) {
  const [quickText, setQuickText] = useState('')
  const [courses, setCourses] = useState<{ id: string; code: string }[]>([])
  const [parsedResult, setParsedResult] = useState<ReturnType<typeof parseQuickAdd> | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  
  // Form states for server actions
  const [assignmentState, assignmentAction] = useActionState(createAssignment, {})
  const [taskState, taskAction] = useActionState(createTask, {})

  // Load courses when dialog opens
  useEffect(() => {
    if (open) {
      getCourses().then(setCourses)
    }
  }, [open])

  const handleClose = useCallback(() => {
    setQuickText('')
    setParsedResult(null)
    setIsProcessing(false)
    onOpenChange(false)
  }, [onOpenChange])

  // Handle form submission results
  useEffect(() => {
    if (assignmentState.success) {
      toast.success('Assignment created successfully!')
      handleClose()
    } else if (assignmentState.error) {
      toast.error(assignmentState.error)
      setIsProcessing(false)
    }
  }, [assignmentState, handleClose])

  useEffect(() => {
    if (taskState.success) {
      toast.success('Task created successfully!')
      handleClose()
    } else if (taskState.error) {
      toast.error(taskState.error)
      setIsProcessing(false)
    }
  }, [taskState, handleClose])

  const handleTextChange = (text: string) => {
    setQuickText(text)
    
    if (text.trim()) {
      const result = parseQuickAdd(text)
      const validated = validateQuickAddResult(result, courses)
      setParsedResult(validated)
    } else {
      setParsedResult(null)
    }
  }

  const handleQuickAdd = async () => {
    if (!parsedResult || !quickText.trim()) return
    
    setIsProcessing(true)
    
    // Create FormData based on parsed result
    const formData = new FormData()
    formData.append('title', parsedResult.data.title)
    
    if (parsedResult.data.priority) {
      formData.append('priority', parsedResult.data.priority)
    }
    
    if (parsedResult.data.due_at) {
      formData.append('due_at', parsedResult.data.due_at)
    }
    
    // Find course ID from code if provided
    if (parsedResult.data.course_code) {
      const course = courses.find(c => 
        c.code.toUpperCase() === parsedResult.data.course_code?.toUpperCase()
      )
      if (course) {
        formData.append('course_id', course.id)
      }
    }
    
    if (parsedResult.type === 'assignment') {
      // Add assignment-specific fields
      if (parsedResult.data.type) {
        formData.append('type', parsedResult.data.type)
      }
      formData.append('status', 'not_started')
      
      // Call assignment action
      assignmentAction(formData)
    } else {
      // Add task-specific fields
      if (parsedResult.data.description) {
        formData.append('notes', parsedResult.data.description)
      }
      
      // Call task action
      taskAction(formData)
    }
  }



  const getConfidenceColor = (confidence: string) => {
    switch (confidence) {
      case 'high':
        return 'text-green-600'
      case 'medium':
        return 'text-yellow-600'
      case 'low':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  const getConfidenceIcon = (confidence: string) => {
    switch (confidence) {
      case 'high':
        return <CheckCircle className="h-4 w-4" />
      case 'medium':
        return <AlertCircle className="h-4 w-4" />
      case 'low':
        return <AlertCircle className="h-4 w-4" />
      default:
        return null
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            Quick Add
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="quick-text">
              Type naturally (e.g., &quot;CSC 365 homework due friday 5pm !&quot;)
            </Label>
            <Input
              id="quick-text"
              placeholder="Add a task or assignment..."
              value={quickText}
              onChange={(e) => handleTextChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleQuickAdd()
                }
              }}
              disabled={isProcessing}
              autoFocus
            />
            <p className="text-xs text-muted-foreground">
              Tips: Include course codes (CSC 365), due dates (tomorrow, friday 5pm), 
              and priority (!, p1, urgent)
            </p>
          </div>
          
          {parsedResult && (
            <Card>
              <CardContent className="pt-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium">Interpretation</h4>
                    <div className={`flex items-center gap-1 text-sm ${getConfidenceColor(parsedResult.confidence)}`}>
                      {getConfidenceIcon(parsedResult.confidence)}
                      <span className="capitalize">{parsedResult.confidence} confidence</span>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant={parsedResult.type === 'assignment' ? 'default' : 'secondary'}>
                        {parsedResult.type === 'assignment' ? 'Assignment' : 'Task'}
                      </Badge>
                      {parsedResult.data.type && (
                        <Badge variant="outline">
                          {parsedResult.data.type}
                        </Badge>
                      )}
                      <Badge 
                        variant={
                          parsedResult.data.priority === 'high' ? 'destructive' : 
                          parsedResult.data.priority === 'low' ? 'secondary' : 
                          'default'
                        }
                      >
                        {parsedResult.data.priority} priority
                      </Badge>
                    </div>
                    
                    <div className="text-sm space-y-1">
                      <p><strong>Title:</strong> {parsedResult.data.title}</p>
                      {parsedResult.data.course_code && (
                        <p>
                          <strong>Course:</strong> {parsedResult.data.course_code}
                          {!courses.find(c => c.code === parsedResult.data.course_code) && (
                            <span className="text-red-600 ml-1">(not found)</span>
                          )}
                        </p>
                      )}
                      {parsedResult.data.due_at && (
                        <p>
                          <strong>Due:</strong> {new Date(parsedResult.data.due_at).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  {parsedResult.confidence === 'low' && (
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        Low confidence interpretation. Consider adding more details like a course code or due date.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
          
          <div className="flex justify-end gap-2">
            <Button 
              variant="outline" 
              onClick={handleClose}
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleQuickAdd}
              disabled={!parsedResult || !quickText.trim() || isProcessing}
            >
              {isProcessing ? 'Creating...' : `Create ${parsedResult?.type === 'assignment' ? 'Assignment' : 'Task'}`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}