'use client'

import React from 'react'
import * as XLSX from 'xlsx'

import { Button } from '@/components/ui/button'
import { useGetData } from '@/hooks/use-get-data'
import { CredentialsModal } from '@/components/people/credentials-modal'
import { DateRangeModal } from '@/components/people/date-range-modal'

interface ScrapeButtonProps {
  className?: string
}

export interface ScrapeResult {
  url: string
  status: number
  title: string
  meta: {
    headTitle: string
    h1: string
    formExists: boolean
  }
  headless: boolean
  slowMo: number
  viewport: { width: number; height: number }
}

export function ScrapeButton({ className }: ScrapeButtonProps) {
  const { loading, error, result, rows, getData } = useGetData()
  const [selected, setSelected] = React.useState<Record<string, boolean>>({})
  const [credentialsModalOpen, setCredentialsModalOpen] = React.useState(false)
  const [dateRangeModalOpen, setDateRangeModalOpen] = React.useState(false)
  const [tempCredentials, setTempCredentials] = React.useState<{ username: string; password: string } | null>(null)

  React.useEffect(() => {
    const initial: Record<string, boolean> = {}

    for (const r of rows) initial[r.documentNumber] = true
    setSelected(initial)
  }, [rows])

  const toggleOne = (doc: string) => {
    setSelected((prev) => ({ ...prev, [doc]: !prev[doc] }))
  }

  const toggleAll = (checked: boolean) => {
    const next: Record<string, boolean> = {}

    for (const r of rows) next[r.documentNumber] = checked
    setSelected(next)
  }

  const selectedRows = rows.filter((r) => selected[r.documentNumber])
  const handleDownload = () => {
    const worksheet = XLSX.utils.json_to_sheet(selectedRows)
    const workbook = XLSX.utils.book_new()

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Datos')
    XLSX.writeFile(workbook, 'usuarios_hoy.xlsx')
  }

  const handleClick = () => {
    setCredentialsModalOpen(true)
  }

  const handleConfirmCredentials = (username: string, password: string) => {
    setTempCredentials({ username, password })
    setCredentialsModalOpen(false)
    setDateRangeModalOpen(true)
  }

  const handleConfirmDateRange = (fechaDesde: string, fechaHasta: string) => {
    if (tempCredentials) {
      getData(tempCredentials.username, tempCredentials.password, fechaDesde, fechaHasta)
      setDateRangeModalOpen(false)
      setTempCredentials(null)
    }
  }

  return (
    <div className={className}>
      <Button data-testid="scrape-button" disabled={loading} onClick={handleClick}>
        {loading ? 'Obteniendo datos...' : 'Obtener datos'}
      </Button>

      <CredentialsModal loading={loading} open={credentialsModalOpen} onConfirm={handleConfirmCredentials} onOpenChange={setCredentialsModalOpen} />

      <DateRangeModal loading={loading} open={dateRangeModalOpen} onConfirm={handleConfirmDateRange} onOpenChange={setDateRangeModalOpen} />

      {error ? (
        <p className="mt-2 text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}
      {result ? (
        <div className="mt-6 w-full max-w-5xl">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="text-sm text-neutral-600">
              Registros: {rows.length} | Seleccionados: {selectedRows.length}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={() => toggleAll(true)}>
                Seleccionar todo
              </Button>
              <Button variant="secondary" onClick={() => toggleAll(false)}>
                Deseleccionar todo
              </Button>
              <Button disabled={selectedRows.length === 0} onClick={handleDownload}>
                Descargar Excel
              </Button>
            </div>
          </div>
          <div className="overflow-auto rounded border">
            <table className="w-full text-left text-sm">
              <thead className="bg-neutral-100">
                <tr>
                  <th className="p-2">
                    <input aria-label="select-all" checked={rows.length > 0 && selectedRows.length === rows.length} type="checkbox" onChange={(e) => toggleAll(e.currentTarget.checked)} />
                  </th>
                  <th className="p-2">Documento</th>
                  <th className="p-2">Nombre</th>
                  <th className="p-2">Fecha</th>
                  <th className="p-2">Nivel</th>
                  <th className="p-2">Contrato</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.documentNumber} className="border-t">
                    <td className="p-2">
                      <input aria-label={`select-${r.documentNumber}`} checked={!!selected[r.documentNumber]} type="checkbox" onChange={() => toggleOne(r.documentNumber)} />
                    </td>
                    <td className="p-2">{r.documentNumber}</td>
                    <td className="p-2">{r.name}</td>
                    <td className="p-2">{r.date}</td>
                    <td className="p-2">{r.level}</td>
                    <td className="p-2">{r.contract}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  )
}
