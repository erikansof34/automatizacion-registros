'use client'

import type { ScrapeResult } from '@/components/scrape-button'

import React from 'react'

export interface PersonRow {
  cargo: string
  detalleIngreso: DetalleIngreso[]
  documentNumber: string
  name: string
  date: string
  level: string
  contract: string
}

export interface DetalleIngreso {
  Referencia: string
  Comentarios: string
  Apellidos?: string
  Nombres?: string
  TipoDocumento?: string
  Cargo?: string
}

interface ApiResponse {
  data: PersonRow[]
  total: number
}

export const useGetData = () => {
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [result, setResult] = React.useState<ScrapeResult | null>(null)
  const [rows, setRows] = React.useState<PersonRow[]>([])

  const getData = async (username: string, password: string, fechaDesde?: string, fechaHasta?: string) => {
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const params = new URLSearchParams()

      if (username) params.append('username', username)

      if (password) params.append('password', password)

      if (fechaDesde) params.append('fechaDesde', fechaDesde)

      if (fechaHasta) params.append('fechaHasta', fechaHasta)

      const url = `/api/scrape${params.toString() ? `?${params.toString()}` : ''}`
      const res = await fetch(url, { method: 'GET' })
      const data = await res.json()

      if (!res.ok) {
        throw new Error(data?.details || data?.error || 'Error inesperado')
      }

      setResult(data)

      const api = data as unknown as ApiResponse

      setRows(api.data ?? [])
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setLoading(false)
    }
  }

  return { loading, error, result, rows, setRows, getData }
}
