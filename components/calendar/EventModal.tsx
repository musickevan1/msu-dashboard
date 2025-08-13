'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { EventForm } from './EventForm'
import { EventDetails } from './EventDetails'
// Simple alert dialog components (placeholder)
const AlertDialog = ({ open, children }: { open: boolean; onOpenChange?: (open: boolean) => void; children: React.ReactNode }) => 
  open ? <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">{children}</div> : null

const AlertDialogContent = ({ children }: { children: React.ReactNode }) => 
  <div className="bg-white rounded-lg p-6 max-w-md mx-4">{children}</div>

const AlertDialogHeader = ({ children }: { children: React.ReactNode }) => 
  <div className="mb-4">{children}</div>

const AlertDialogTitle = ({ children }: { children: React.ReactNode }) => 
  <h3 className="text-lg font-semibold">{children}</h3>

const AlertDialogDescription = ({ children }: { children: React.ReactNode }) => 
  <p className="text-sm text-muted-foreground mt-2">{children}</p>

const AlertDialogFooter = ({ children }: { children: React.ReactNode }) => 
  <div className="flex justify-end gap-2 mt-4">{children}</div>

const AlertDialogCancel = ({ children, ...props }: { children: React.ReactNode; onClick?: () => void }) => 
  <Button variant="outline" {...props}>{children}</Button>

const AlertDialogAction = ({ children, ...props }: { children: React.ReactNode; onClick?: () => void; className?: string }) => 
  <Button {...props}>{children}</Button>
import type { Event, Course } from '@/lib/types'

interface EventModalProps {
  isOpen: boolean
  onClose: () => void
  event?: Event | null
  courses: Course[]
  mode: 'view' | 'create' | 'edit'
  onEventCreate?: (eventData: Partial<Event>) => Promise<void>
  onEventUpdate?: (eventData: Partial<Event>) => Promise<void>
  onEventDelete?: (eventId: string) => Promise<void>
  isLoading?: boolean
}

export function EventModal({
  isOpen,
  onClose,
  event,
  courses,
  mode: initialMode,
  onEventCreate,
  onEventUpdate,
  onEventDelete,
  isLoading = false
}: EventModalProps) {
  const [mode, setMode] = useState<'view' | 'create' | 'edit'>(initialMode)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  // Reset mode when modal opens/closes or event changes
  useEffect(() => {
    setMode(initialMode)
  }, [initialMode])

  const handleEdit = () => {
    setMode('edit')
  }

  const handleCancelEdit = () => {
    if (event) {
      setMode('view')
    } else {
      onClose()
    }
  }

  const handleDelete = () => {
    setShowDeleteDialog(true)
  }

  const handleConfirmDelete = async () => {
    if (event && onEventDelete) {
      await onEventDelete(event.id)
      setShowDeleteDialog(false)
      onClose()
    }
  }

  const handleSubmit = async (eventData: Partial<Event>) => {
    try {
      if (mode === 'create' && onEventCreate) {
        await onEventCreate(eventData)
      } else if (mode === 'edit' && onEventUpdate && event) {
        await onEventUpdate({ ...eventData, id: event.id })
      }
      onClose()
    } catch (error) {
      // Error handling is done in the parent component
      console.error('Error submitting event:', error)
    }
  }

  const getModalTitle = () => {
    switch (mode) {
      case 'create':
        return 'Create Event'
      case 'edit':
        return 'Edit Event'
      case 'view':
        return event?.title || 'Event Details'
      default:
        return 'Event'
    }
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{getModalTitle()}</DialogTitle>
          </DialogHeader>

          <div className="mt-4">
            {mode === 'view' && event ? (
              <EventDetails
                event={event}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onClose={onClose}
                canEdit={!!onEventUpdate}
                canDelete={!!onEventDelete}
              />
            ) : (
              <EventForm
                event={event || undefined}
                courses={courses}
                onSubmit={handleSubmit}
                onCancel={handleCancelEdit}
                isLoading={isLoading}
                mode={mode === 'create' ? 'create' : 'edit'}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Event</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{event?.title}&quot;? This action cannot be undone.
              {event?.parent_event_id && (
                <div className="mt-2 text-sm text-muted-foreground">
                  Note: This will only delete this instance of the recurring event.
                </div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete Event
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}