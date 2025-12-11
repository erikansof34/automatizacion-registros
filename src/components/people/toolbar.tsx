'use client'

import { useEffect, useState } from 'react'
import { Upload } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ColumnSelector, type ColumnConfig } from '@/components/people/column-selector'
import { FilterSheet } from '@/components/people/filter-sheet'
import { SharePointConfigModal } from '@/components/people/configSheet-modal'

interface PeopleToolbarProps {
  query: string
  nivel: string
  sinContrato: string[]
  fecha: string
  cargo: string
  onQueryChange: (value: string) => void
  onNivelChange: (value: string) => void
  onSinContratoChange: (value: string[]) => void
  onFechaChange: (value: string) => void
  onCargoChange: (value: string) => void
  loading: boolean
  total: number
  selectedCount: number
  onSelectAll: () => void
  onDeselectAll: () => void
  onDownload: () => void
  onFetch: () => void
  columns: ColumnConfig[]
  onColumnsChange: (columns: ColumnConfig[]) => void
  onSyncToSharePoint: () => void
  sharepointSyncing: boolean
  sharepointConfigured: boolean
}

export function PeopleToolbar({
  query,
  nivel,
  sinContrato,
  fecha,
  cargo,
  onQueryChange,
  onNivelChange,
  onSinContratoChange,
  onFechaChange,
  onCargoChange,
  loading,
  total,
  selectedCount,
  onSelectAll,
  onDeselectAll,
  onDownload,
  onFetch,
  columns,
  onColumnsChange,
  onSyncToSharePoint,
  sharepointSyncing,
  sharepointConfigured
}: PeopleToolbarProps) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (loading || sharepointSyncing) {
      setProgress(5)

      const interval = setInterval(() => {
        setProgress((prev) => (prev < 90 ? prev + 5 : prev))
      }, 500)

      return () => clearInterval(interval)
    } else {
      setProgress(100)

      const timeout = setTimeout(() => setProgress(0), 800)

      return () => clearTimeout(timeout)
    }
  }, [loading, sharepointSyncing])

  const activeFiltersCount = [query, nivel !== 'todos', cargo !== 'todos', sinContrato[0] !== 'todos', fecha].filter(Boolean).length

  return (
    <div className="mb-4 space-y-4">
      {/* Barra de búsqueda y acciones */}
      <div className="flex flex-wrap items-center gap-3">
        <Input className="w-64 bg-white shadow-sm" placeholder="🔍 Buscar por documento..." value={query} onChange={(e) => onQueryChange(e.currentTarget.value)} />

        <FilterSheet
          cargo={cargo}
          fecha={fecha}
          nivel={nivel}
          sinContrato={sinContrato}
          onCargoChange={onCargoChange}
          onFechaChange={onFechaChange}
          onNivelChange={onNivelChange}
          onSinContratoChange={onSinContratoChange}
        />

        <Button className="bg-blue-600 text-white shadow-sm hover:bg-blue-700" data-testid="fetch-button" disabled={loading} onClick={onFetch}>
          {loading ? '⏳ Cargando...' : '📥 Obtener datos'}
        </Button>

        <SharePointConfigModal onConfigSaved={() => {}} />

        <div className="ml-auto">
          <ColumnSelector columns={columns} onColumnsChange={onColumnsChange} />
        </div>
      </div>

      {/* Badges de filtros activos */}
      <div className="flex flex-wrap items-center gap-2 rounded-lg bg-gray-50 p-3">
        <div className="flex flex-wrap items-center gap-2">
          {activeFiltersCount > 0 && <span className="text-sm font-medium text-gray-600">Filtros activos ({activeFiltersCount}):</span>}

          {query && (
            <Badge className="flex items-center gap-1.5 bg-white pr-1" variant="outline">
              📄 Doc: {query}
              <button onClick={() => onQueryChange('')}>❌</button>
            </Badge>
          )}

          {nivel !== 'todos' && (
            <Badge className="flex items-center gap-1.5 bg-white pr-1" variant="outline">
              📍 Nivel: {nivel}
              <button onClick={() => onNivelChange('todos')}>❌</button>
            </Badge>
          )}

          {cargo !== 'todos' && (
            <Badge className="flex items-center gap-1.5 bg-white pr-1" variant="outline">
              💼 Cargo: {cargo}
              <button onClick={() => onCargoChange('todos')}>❌</button>
            </Badge>
          )}

          {sinContrato[0] !== 'todos' && (
            <Badge className="flex items-center gap-1.5 bg-white pr-1" variant="outline">
              ⚙️ Contrato: {sinContrato.map((v) => (v === ' ' ? 'Sin contrato' : v)).join(', ')}
              <button onClick={() => onSinContratoChange(['todos'])}>❌</button>
            </Badge>
          )}

          {fecha && (
            <Badge className="flex items-center gap-1.5 bg-white pr-1" variant="outline">
              📅 Desde: {fecha.replace('T', ' ')}
              <button onClick={() => onFechaChange('')}>❌</button>
            </Badge>
          )}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <Badge className="bg-blue-100 text-blue-700" variant="secondary">
            Total: {total}
          </Badge>
          <Badge className="bg-green-100 text-green-700" variant="secondary">
            Seleccionados: {selectedCount}
          </Badge>
        </div>
      </div>

      {/* Acciones */}
      <div className="flex flex-wrap items-center gap-2">
        <Button className="border-green-300 bg-green-50 text-green-700 hover:bg-green-100" variant="outline" onClick={onSelectAll}>
          ✓ Seleccionar todo
        </Button>

        <Button className="border-red-300 bg-red-50 text-red-700 hover:bg-red-100" variant="outline" onClick={onDeselectAll}>
          ✕ Deseleccionar todo
        </Button>

        <div className="ml-auto flex gap-2">
          <Button
            className="bg-purple-600 text-white shadow-sm hover:bg-purple-700 disabled:opacity-50"
            disabled={selectedCount === 0 || !sharepointConfigured || sharepointSyncing}
            onClick={onSyncToSharePoint}
          >
            <Upload className="mr-2 h-4 w-4" />
            {sharepointSyncing ? 'Vinculando...' : `Vincular a Google Sheets (${selectedCount})`}
          </Button>

          <Button className="bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50" disabled={selectedCount === 0} onClick={onDownload}>
            📊 Descargar Excel ({selectedCount})
          </Button>
        </div>
      </div>

      {/* Progreso */}
      {(loading || sharepointSyncing) && <Progress className="h-2 bg-gray-200" value={progress} />}
    </div>
  )
}
