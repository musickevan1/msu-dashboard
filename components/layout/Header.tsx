'use client'

import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { QuickAddDialog } from '@/components/dashboard/QuickAddDialog'

export function Header() {
  const [quickAddOpen, setQuickAddOpen] = useState(false)

  return (
    <>
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-14 items-center justify-between px-6">
          <div className="flex items-center space-x-4">
            <h2 className="text-lg font-semibold">Welcome back!</h2>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button
              size="sm"
              onClick={() => setQuickAddOpen(true)}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              Quick Add
            </Button>
          </div>
        </div>
      </header>

      <QuickAddDialog 
        open={quickAddOpen} 
        onOpenChange={setQuickAddOpen} 
      />
    </>
  )
}