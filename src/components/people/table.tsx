'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'

import { Button } from '@/components/ui/button'

export interface DetalleIngreso {
  Apellidos?: string
  Nombres?: string
  TipoDocumento?: string
  Cargo?: string
  Comentarios?: string
  Referencia?: string
}

export interface PersonRow {
  documentNumber: string
  name: string
  date: string
  level: string
  contract: string
  detalleIngreso: DetalleIngreso[]
}

interface PeopleTableProps {
  rows: PersonRow[]
  selected: Record<string, boolean>
  onToggleOne: (doc: string) => void
  onToggleAll: (checked: boolean) => void
  visibleColumns: Set<string>
  nivel: string
}

// ✅ Función mejorada para detectar género
function detectarGenero(nombre?: string): string {
  if (!nombre) return '—'

  const primerNombre = nombre.split(' ')[0].trim().toUpperCase()

  const nombresFemeninos = [
    'ANA',
    'MARIA',
    'LUZ',
    'MARTA',
    'DIANA',
    'SANDRA',
    'CLAUDIA',
    'PATRICIA',
    'CAROLINA',
    'ANDREA',
    'LAURA',
    'CAMILA',
    'YULIANA',
    'KAREN',
    'ANGELA',
    'NATALIA',
    'JULIANA',
    'VERONICA',
    'SOFIA',
    'YULY',
    'CARMEN',
    'YOLIS',
    'BEATRIZ',
    'NATALI',
    'BRANDIS'
  ]

  if (nombresFemeninos.includes(primerNombre)) return 'Femenino'

  const ultimaLetra = primerNombre.slice(-1)
  const femeninas = ['A', 'Y']

  return femeninas.includes(ultimaLetra) ? 'Femenino' : 'Masculino'
}

function extraerCorreo(texto?: string): string | null {
  if (!texto) return null

  // Detecta correos dentro de un texto
  const regexCorreo = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/
  const match = texto.match(regexCorreo)

  return match ? match[0] : null
}

// ✅ Función para generar correo institucional
function generarCorreoDesdeReferencia(referencia?: string, comentarios?: string): string {
  // 1) Primero tratar de extraer un correo desde Comentarios
  const correoComent = extraerCorreo(comentarios)

  if (correoComent) return correoComent

  if (!referencia) return '—'

  // Ejemplo referencia: "1046905715 - CLAUDIA PATRICIA CORTES PEREZ"
  // Separamos por el guion
  const partes = referencia.split('-')

  if (partes.length < 2) return '—'

  // Tomamos la parte del nombre y limpiamos espacios
  const nombreCompleto = partes[1].trim()

  // Convertimos a minúsculas
  const partesNombre = nombreCompleto.toLowerCase().split(' ')

  if (partesNombre.length < 2) return '—'

  const primerNombre = partesNombre[0]
  const primerApellido = partesNombre[partesNombre.length - 2] // O el penúltimo
  // Nota: El último suele ser el segundo apellido, por eso tomamos el penúltimo.

  return `${primerNombre}.${primerApellido}@aris-mining.co`
}

export function PeopleTable({ rows, selected, onToggleOne, onToggleAll, visibleColumns, nivel }: PeopleTableProps) {
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 15

  // Calcular paginación
  const totalPages = Math.ceil(rows.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentRows = rows.slice(startIndex, endIndex)

  // Funciones de navegación
  const goToFirstPage = () => setCurrentPage(1)
  const goToLastPage = () => setCurrentPage(totalPages)
  const goToPreviousPage = () => setCurrentPage((prev) => Math.max(1, prev - 1))
  const goToNextPage = () => setCurrentPage((prev) => Math.min(totalPages, prev + 1))

  return (
    <div className="space-y-4">
      <div className="overflow-auto rounded-xl border border-gray-200 bg-white shadow-md">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b-2 border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
              <th className="p-3 text-center">
                <input
                  aria-label="select-all"
                  checked={currentRows.length > 0 && currentRows.every((r) => selected[r.documentNumber])}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
                  type="checkbox"
                  onChange={(e) => onToggleAll(e.currentTarget.checked)}
                />
              </th>
              {visibleColumns.has('empresa') && <th className="min-w-[120px] p-3 font-semibold text-gray-700">Empresa</th>}
              {visibleColumns.has('nombres') && <th className="min-w-[120px] p-3 font-semibold text-gray-700">Nombres</th>}
              {visibleColumns.has('apellidos') && <th className="min-w-[120px] p-3 font-semibold text-gray-700">Apellidos</th>}
              {visibleColumns.has('tipoDocumento') && <th className="min-w-[100px] p-3 font-semibold text-gray-700">Tipo Documento</th>}
              {visibleColumns.has('documento') && <th className="min-w-[100px] p-3 font-semibold text-gray-700">Documento</th>}
              {visibleColumns.has('genero') && <th className="min-w-[80px] p-3 font-semibold text-gray-700">Género</th>}
              {visibleColumns.has('prefijoMovil') && <th className="min-w-[80px] p-3 font-semibold text-gray-700">Prefijo Móvil</th>}
              {visibleColumns.has('numeroMovil') && <th className="min-w-[120px] p-3 font-semibold text-gray-700">Número Móvil</th>}
              {visibleColumns.has('numeroFijo') && <th className="min-w-[100px] p-3 font-semibold text-gray-700">Número Fijo</th>}
              {visibleColumns.has('correo') && <th className="min-w-[200px] p-3 font-semibold text-gray-700">Correo</th>}
              {visibleColumns.has('correoAlternativo') && <th className="min-w-[200px] p-3 font-semibold text-gray-700">Correo alternativo</th>}
              {visibleColumns.has('fecha') && <th className="min-w-[140px] p-3 font-semibold text-gray-700">Fecha</th>}
              {visibleColumns.has('nivel') && <th className="min-w-[100px] p-3 font-semibold text-gray-700">Nivel</th>}
              {visibleColumns.has('contrato') && <th className="min-w-[120px] p-3 font-semibold text-gray-700">Contrato</th>}
              {visibleColumns.has('cargo') && <th className="min-w-[120px] p-3 font-semibold text-gray-700">Cargo</th>}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {currentRows.map((r, index) => {
              const detalle = r.detalleIngreso?.[0]

              const referencia = detalle?.Referencia || ''
              const nombres = detalle?.Nombres || '—'
              const apellidos = detalle?.Apellidos || '—'
              const tipoDoc = detalle?.TipoDocumento || '—'
              const cargo = detalle?.Cargo || '—'
              const genero = detectarGenero(nombres)
              const comentarios = detalle?.Comentarios || ''
              const correo = generarCorreoDesdeReferencia(referencia, comentarios)

              return (
                <tr
                  key={`${r.documentNumber}-${r.date}`}
                  className={`transition-all duration-150 hover:bg-blue-50 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} ${selected[r.documentNumber] ? 'bg-blue-100 hover:bg-blue-200' : ''}`}
                >
                  <td className="p-3 text-center">
                    <input
                      aria-label={`select-${r.documentNumber}`}
                      checked={!!selected[r.documentNumber]}
                      className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
                      type="checkbox"
                      onChange={() => onToggleOne(r.documentNumber)}
                    />
                  </td>
                  {visibleColumns.has('empresa') && (
                    <td className={`p-3 text-sm ${nivel === 'todos' ? 'text-gray-400 italic' : 'text-blue-600'}`}>
                      {nivel.toLowerCase() === 'segovia' ? 'ARIS SEGOVIA' : nivel.toLowerCase() === 'marmato' ? 'ARIS MARMATO' : nivel === 'todos' ? 'Por definir con el filtro' : correo}
                    </td>
                  )}
                  {visibleColumns.has('nombres') && <td className="p-3 font-medium whitespace-nowrap text-gray-900">{nombres?.toLowerCase().replace(/\b\w/g, (letra) => letra.toUpperCase())}</td>}
                  {visibleColumns.has('apellidos') && <td className="p-3 font-medium whitespace-nowrap text-gray-900">{apellidos.toLowerCase().replace(/\b\w/g, (letra) => letra.toUpperCase())}</td>}
                  {visibleColumns.has('tipoDocumento') && <td className="p-3 whitespace-nowrap text-gray-600">{tipoDoc}</td>}
                  {visibleColumns.has('documento') && <td className="p-3 font-semibold text-gray-900">{r.documentNumber}</td>}
                  {visibleColumns.has('genero') && (
                    <td className="p-3">
                      <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${genero === 'Femenino' ? 'bg-pink-100 text-pink-700' : 'bg-blue-100 text-blue-700'}`}>{genero}</span>
                    </td>
                  )}
                  {visibleColumns.has('prefijoMovil') && <td className="p-3 text-gray-600">+57</td>}
                  {visibleColumns.has('numeroMovil') && <td className="p-3 font-medium text-gray-900">{r.documentNumber}</td>}
                  {visibleColumns.has('numeroFijo') && <td className="p-3 text-gray-400">—</td>}
                  {visibleColumns.has('correo') && <td className="p-3 text-sm text-blue-600">{correo}</td>}
                  {visibleColumns.has('correoAlternativo') && (
                    <td className={`p-3 text-sm ${nivel === 'todos' ? 'text-gray-400 italic' : 'text-blue-600'}`}>
                      {nivel.toLowerCase() === 'segovia'
                        ? 'gestion.contratistasams@aris-mining.co'
                        : nivel.toLowerCase() === 'marmato'
                          ? 'victor.fonseca@aris-mining.co'
                          : nivel === 'todos'
                            ? 'Por definir con el filtro'
                            : correo}
                    </td>
                  )}
                  {visibleColumns.has('fecha') && <td className="p-3 text-gray-600">{r.date}</td>}
                  {visibleColumns.has('nivel') && (
                    <td className="p-3">
                      <span className="inline-flex rounded-md bg-purple-100 px-2 py-1 text-xs font-medium text-purple-700">{r.level}</span>
                    </td>
                  )}
                  {visibleColumns.has('contrato') && <td className="p-3 text-gray-600">{r.contract}</td>}
                  {visibleColumns.has('cargo') && <td className="p-3 text-gray-700">{cargo?.toLowerCase().replace(/\b\w/g, (letra) => letra.toUpperCase())}</td>}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      {rows.length > 0 && (
        <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-700">
              Mostrando <span className="font-semibold">{startIndex + 1}</span> a <span className="font-semibold">{Math.min(endIndex, rows.length)}</span> de{' '}
              <span className="font-semibold">{rows.length}</span> registros
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button className="h-8 w-8 p-0" disabled={currentPage === 1} size="sm" variant="outline" onClick={goToFirstPage}>
              <ChevronsLeft className="h-4 w-4" />
            </Button>

            <Button className="h-8 w-8 p-0" disabled={currentPage === 1} size="sm" variant="outline" onClick={goToPreviousPage}>
              <ChevronLeft className="h-4 w-4" />
            </Button>

            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNumber

                if (totalPages <= 5) {
                  pageNumber = i + 1
                } else if (currentPage <= 3) {
                  pageNumber = i + 1
                } else if (currentPage >= totalPages - 2) {
                  pageNumber = totalPages - 4 + i
                } else {
                  pageNumber = currentPage - 2 + i
                }

                return (
                  <Button
                    key={pageNumber}
                    className={`h-8 w-8 p-0 ${currentPage === pageNumber ? 'bg-blue-600 text-white hover:bg-blue-700' : ''}`}
                    size="sm"
                    variant={currentPage === pageNumber ? 'default' : 'outline'}
                    onClick={() => setCurrentPage(pageNumber)}
                  >
                    {pageNumber}
                  </Button>
                )
              })}
            </div>

            <Button className="h-8 w-8 p-0" disabled={currentPage === totalPages} size="sm" variant="outline" onClick={goToNextPage}>
              <ChevronRight className="h-4 w-4" />
            </Button>

            <Button className="h-8 w-8 p-0" disabled={currentPage === totalPages} size="sm" variant="outline" onClick={goToLastPage}>
              <ChevronsRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="text-sm text-gray-700">
            Página <span className="font-semibold">{currentPage}</span> de <span className="font-semibold">{totalPages}</span>
          </div>
        </div>
      )}
    </div>
  )
}
