'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'

interface DateRangeModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: (fechaDesde: string, fechaHasta: string) => void
  loading: boolean
}

export function DateRangeModal({ open, onOpenChange, onConfirm, loading }: DateRangeModalProps) {
  const [fechaDesde, setFechaDesde] = useState('')
  const [fechaHasta, setFechaHasta] = useState('')

  const handleConfirm = () => {
    if (fechaDesde && fechaHasta) {
      onConfirm(fechaDesde, fechaHasta)
      onOpenChange(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Seleccionar rango de fechas</DialogTitle>
          <DialogDescription>Elige el rango de fechas para obtener los datos</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="fecha-desde">Desde</Label>
            <Input className="bg-white" id="fecha-desde" type="datetime-local" value={fechaDesde} onChange={(e) => setFechaDesde(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="fecha-hasta">Hasta</Label>
            <Input className="bg-white" id="fecha-hasta" type="datetime-local" value={fechaHasta} onChange={(e) => setFechaHasta(e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button disabled={loading} variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button disabled={!fechaDesde || !fechaHasta || loading} onClick={handleConfirm}>
            Confirmar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
