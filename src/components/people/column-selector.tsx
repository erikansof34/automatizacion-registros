'use client'

import { useState } from 'react'
import { Settings2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuCheckboxItem, DropdownMenuTrigger, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'

export interface ColumnConfig {
  id: string
  label: string
  visible: boolean
}

interface ColumnSelectorProps {
  columns: ColumnConfig[]
  onColumnsChange: (columns: ColumnConfig[]) => void
}

export function ColumnSelector({ columns, onColumnsChange }: ColumnSelectorProps) {
  const [open, setOpen] = useState(false)

  const handleToggle = (columnId: string) => {
    const updated = columns.map((col) => (col.id === columnId ? { ...col, visible: !col.visible } : col))

    onColumnsChange(updated)
  }

  const visibleCount = columns.filter((col) => col.visible).length

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button className="gap-2 bg-white" size="sm" variant="outline">
          <Settings2 className="h-4 w-4" />
          Columnas ({visibleCount}/{columns.length})
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Mostrar columnas</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {columns.map((column) => (
          <DropdownMenuCheckboxItem key={column.id} checked={column.visible} onCheckedChange={() => handleToggle(column.id)}>
            {column.label}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
