'use client'

import { Filter } from 'lucide-react'

import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

interface FilterSheetProps {
  nivel: string
  sinContrato: string[]
  fecha: string
  cargo: string
  onNivelChange: (value: string) => void
  onSinContratoChange: (value: string[]) => void
  onFechaChange: (value: string) => void
  onCargoChange: (value: string) => void
}

export function FilterSheet({ nivel, sinContrato, fecha, cargo, onNivelChange, onSinContratoChange, onFechaChange, onCargoChange }: FilterSheetProps) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button size="default" variant="outline">
          <Filter className="mr-2 h-4 w-4" />
          Filtros
        </Button>
      </SheetTrigger>

      <SheetContent className="flex h-full flex-col p-0">
        <SheetHeader className="p-4 pb-2">
          <SheetTitle>Filtros de tabla</SheetTitle>
          <SheetDescription>Configura los filtros para mostrar solo los registros que necesitas</SheetDescription>
        </SheetHeader>

        {/* Contenedor scrollable */}
        <div className="flex-1 space-y-6 overflow-y-auto px-4 pb-6">
          {/* Filtro por nivel */}
          <div className="flex flex-col gap-2">
            <Label>Nivel</Label>

            <select className="rounded-md border bg-white p-2" value={nivel} onChange={(e) => onNivelChange(e.target.value)}>
              <option value="todos">Todos</option>
              <option value="Segovia">Segovia</option>
              <option value="Marmato">Marmato</option>
            </select>
          </div>

          <Separator />

          {/* MULTISELECT → Tipo de contrato */}
          <div className="flex flex-col gap-2">
            <Label>Tipo de contrato</Label>

            <div className="space-y-2 rounded-lg border bg-white p-3">
              {[
                { value: 'todos', label: 'Todos' },
                { value: 'Proveedor', label: 'Proveedor' },
                { value: 'Visitante', label: 'Visitante' },
                { value: 'Proveedor - Visitante', label: 'Proveedor - Visitante' },
                { value: ' ', label: 'Sin contrato' }
              ].map((item) => {
                const checked = sinContrato.includes(item.value)

                return (
                  <label key={item.value} className="flex cursor-pointer items-center gap-2 select-none">
                    <input
                      checked={checked}
                      type="checkbox"
                      onChange={() => {
                        let updated = [...sinContrato]

                        if (item.value === 'todos') {
                          updated = ['todos']
                        } else {
                          updated = updated.filter((v) => v !== 'todos')

                          if (checked) {
                            updated = updated.filter((v) => v !== item.value)
                          } else {
                            updated.push(item.value)
                          }
                        }

                        if (updated.length === 0) updated = ['todos']

                        onSinContratoChange(updated)
                      }}
                    />
                    {item.label}
                  </label>
                )
              })}
            </div>
          </div>

          <Separator />

          {/* Cargo */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="cargo-filter">Cargo</Label>

            <select className="rounded-md border bg-white p-2" id="cargo-filter" value={cargo} onChange={(e) => onCargoChange(e.target.value)}>
              <option value="todos">Todos</option>
              <option value="CONDUCTOR">Conductor</option>
            </select>
          </div>

          <Separator />

          {/* Filtro por fecha */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="fecha-filter">Desde (fecha y hora)</Label>
            <Input className="bg-white" id="fecha-filter" type="datetime-local" value={fecha} onChange={(e) => onFechaChange(e.currentTarget.value)} />
            <p className="text-muted-foreground text-sm">Muestra registros desde esta fecha y hora en adelante.</p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
