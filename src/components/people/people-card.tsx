'use client'

import type { ColumnConfig } from '@/components/people/column-selector'

import React, { useEffect, useMemo, useState } from 'react'
import * as XLSX from 'xlsx'
import { toast } from 'sonner'

import { PeopleToolbar } from '@/components/people/toolbar'
import { PeopleTable } from '@/components/people/table'
import { DateRangeModal } from '@/components/people/date-range-modal'
import { useGetData } from '@/hooks/use-get-data'
import { CredentialsModal } from '@/components/people/credentials-modal'

// Función para detectar género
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
    'YULY'
  ]

  if (nombresFemeninos.includes(primerNombre)) return 'Femenino'

  const ultimaLetra = primerNombre.slice(-1)

  return ['A', 'Y'].includes(ultimaLetra) ? 'Femenino' : 'Masculino'
}

function extraerCorreo(texto?: string): string | null {
  if (!texto) return null

  // Detecta correos dentro de un texto
  const regexCorreo = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/
  const match = texto.match(regexCorreo)

  return match ? match[0] : null
}

// Generar correo institucional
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

const DEFAULT_COLUMNS: ColumnConfig[] = [
  { id: 'empresa', label: 'Empresa', visible: false },
  { id: 'nombres', label: 'Nombres', visible: true },
  { id: 'apellidos', label: 'Apellidos', visible: true },
  { id: 'tipoDocumento', label: 'Tipo Documento', visible: true },
  { id: 'documento', label: 'Documento', visible: true },
  { id: 'genero', label: 'Género', visible: false },
  { id: 'prefijoMovil', label: 'Prefijo Móvil', visible: false },
  { id: 'numeroMovil', label: 'Número Móvil', visible: false },
  { id: 'numeroFijo', label: 'Número Fijo', visible: false },
  { id: 'correo', label: 'Correo', visible: false },
  { id: 'correoAlternativo', label: 'Correo alternativo', visible: true },
  { id: 'fecha', label: 'Fecha', visible: true },
  { id: 'nivel', label: 'Nivel', visible: true },
  { id: 'contrato', label: 'Contrato', visible: true },
  { id: 'cargo', label: 'Cargo', visible: false }
]

const STORAGE_KEY = 'people-table-columns'
const WEBHOOK_URL = 'https://unydos.app.n8n.cloud/webhook/sync-data'

export function PeopleCard() {
  const { loading, error, rows, getData } = useGetData()
  const [query, setQuery] = React.useState('')
  const [nivel, setNivel] = React.useState('todos')
  const [sinContrato, setSinContrato] = useState<string[]>(['todos'])
  const [fecha, setFecha] = React.useState('')
  const [cargo, setCargo] = useState('todos')
  const [selected, setSelected] = useState<Record<string, boolean>>({})
  const [credentialsModalOpen, setCredentialsModalOpen] = useState(false)
  const [dateRangeModalOpen, setDateRangeModalOpen] = useState(false)
  const [tempCredentials, setTempCredentials] = useState<{ username: string; password: string } | null>(null)
  const [columns, setColumns] = useState<ColumnConfig[]>(DEFAULT_COLUMNS)

  const [sharepointSyncing, setSharepointSyncing] = useState(false)
  const [sharepointConfigured, setSharepointConfigured] = useState(false)

  // Persistencia de columnas
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)

    if (stored) {
      try {
        setColumns(JSON.parse(stored))
      } catch {
        setColumns(DEFAULT_COLUMNS)
      }
    }

    setSharepointConfigured(!!WEBHOOK_URL)
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(columns))
  }, [columns])

  const visibleColumns = useMemo(() => {
    return new Set(columns.filter((col) => col.visible).map((col) => col.id))
  }, [columns])

  // Seleccionar todos al cargar
  useEffect(() => {
    const next: Record<string, boolean> = {}

    for (const r of rows) next[r.documentNumber] = true
    setSelected(next)
  }, [rows])

  // FILTRADO FINAL
  const filtered = useMemo(() => {
    return rows.filter((r) => {
      const matchQuery = query.trim() ? r.documentNumber.includes(query.trim()) : true

      const matchNivel = nivel === 'todos' ? true : r.level?.toLowerCase().includes(nivel.toLowerCase())

      const contractValue = (r.contract || '').trim().toLowerCase()

      let matchContrato = true

      if (sinContrato.includes('todos')) {
        matchContrato = true
      } else if (sinContrato.includes(' ')) {
        matchContrato = contractValue === '' || contractValue === 'sin contrato'
      } else {
        matchContrato = sinContrato.some((c) => contractValue.includes(c.trim().toLowerCase()))
      }

      const matchCargo = cargo === 'todos' ? true : r.detalleIngreso?.[0]?.Cargo === cargo

      let matchFecha = true

      if (fecha) {
        const fechaInput = new Date(fecha)
        const [fechaParte, horaParte] = r.date.split(' ')
        const fechaRegistro = new Date(`${fechaParte}T${horaParte}`)

        matchFecha = fechaRegistro >= fechaInput
      }

      return matchQuery && matchNivel && matchContrato && matchFecha && matchCargo
    })
  }, [rows, query, nivel, sinContrato, fecha, cargo])

  const toggleOne = (doc: string) => setSelected((prev) => ({ ...prev, [doc]: !prev[doc] }))

  const toggleAll = (checked: boolean) => {
    const next: Record<string, boolean> = {}

    for (const r of filtered) next[r.documentNumber] = checked
    setSelected(next)
  }

  const selectedRows = filtered.filter((r) => selected[r.documentNumber])

  // Función auxiliar para mapear tipo de documento
  const mapearTipoDocumento = (tipoDocOriginal: string) => {
    const mapa = {
      'cédula nacional': 'CC',
      'cedula nacional': 'CC',
      'cédula de extranjería': 'CE',
      'cedula de extranjería': 'CE',
      'tarjeta de identidad': 'TI',
      pasaporte: 'PP'
    }

    return (mapa as { [key: string]: string })[tipoDocOriginal.toLowerCase()] || tipoDocOriginal
  }

  // Función auxiliar para obtener empresa según nivel
  const obtenerEmpresa = (nivel: string, correo = '') => {
    const empresas: { [key: string]: string } = {
      segovia: 'ARIS SEGOVIA VISITANTES',
      marmato: 'ARIS MARMATO VISITANTES',
      todos: 'Por definir con el filtro'
    }

    return empresas[nivel.toLowerCase()] || correo
  }

  // Función auxiliar para obtener correo alternativo
  const obtenerCorreoAlternativo = (nivel: string, correo = '') => {
    const correos: { [key: string]: string } = {
      segovia: 'gestion.contratistasams@aris-mining.co',
      marmato: 'victor.fonseca@aris-mining.co',
      todos: 'Por definir con el filtro'
    }

    return correos[nivel.toLowerCase()] || correo
  }

  // Función compartida para procesar registros
  const procesarRegistro = (r: any, nivel: string, incluirMesYSheet = false) => {
    const detalle = r.detalleIngreso?.[0] || {}

    const nombres = detalle.Nombres || '—'
    const apellidos = detalle.Apellidos || '—'
    const referencia = detalle.Referencia || ''
    const comentarios = detalle.Comentarios || ''

    const genero = detectarGenero(nombres)
    const correo = generarCorreoDesdeReferencia(referencia, comentarios)
    const tipoDoc = mapearTipoDocumento(detalle.TipoDocumento || '—')

    const registro = {
      Empresa: obtenerEmpresa(nivel, correo),
      Nombres: nombres,
      Apellidos: apellidos,
      'Tipo Documento': tipoDoc,
      Documento: r.documentNumber,
      Género: genero,
      'Prefijo Móvil': '+57',
      'Número Móvil': r.documentNumber,
      'Número Fijo': '',
      Correo: correo,
      'Correo Alternativo': obtenerCorreoAlternativo(nivel, correo),
      Estado: 'Activo',
      sheetSegovia: '',
      sheetMarmato: '',
      Fecha: r.date,
      Nivel: r.level || '—',
      Contrato: detalle.Contrato || '—',
      Cargo: detalle.Cargo || '—',
      mes: '',
      fecha: ''
    }

    // Agregar campos adicionales para SharePoint
    if (incluirMesYSheet) {
      const meses = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE']
      const ahora = new Date()
      const mesActual = meses[ahora.getMonth()]

      const fechaActual = `${String(ahora.getDate()).padStart(2, '0')}-${String(ahora.getMonth() + 1).padStart(2, '0')}-${ahora.getFullYear()}`

      registro.mes = mesActual
      registro.fecha = fechaActual

      registro.mes = mesActual

      // Agregar sheet según nivel
      if (nivel.toLowerCase() === 'segovia') {
        registro.sheetSegovia = localStorage.getItem('sheet-url-segovia') || ''
      } else if (nivel.toLowerCase() === 'marmato') {
        registro.sheetMarmato = localStorage.getItem('sheet-url-marmato') || ''
      }
    }

    return registro
  }

  // Handler simplificado para descargar
  const handleDownload = () => {
  const datosExcel = selectedRows.map((r) => {
    const registro = procesarRegistro(r, nivel, false)

    const {
      sheetSegovia,
      sheetMarmato,
      Fecha,
      Nivel,
      Contrato,
      Cargo,
      mes,
      fecha,
      ...registroLimpio
    } = registro

    return registroLimpio
  })

  const worksheet = XLSX.utils.json_to_sheet(datosExcel)
  const workbook = XLSX.utils.book_new()

  XLSX.utils.book_append_sheet(workbook, worksheet, 'Usuarios del Día')

  // 📌 Nombre dinámico según nivel
  const nombreArchivo =
    nivel.toLowerCase() === 'marmato'
      ? 'Marmato.xlsx'
      : nivel.toLowerCase() === 'segovia'
      ? 'Segovia.xlsx'
      : 'usuarios_hoy.xlsx'

  XLSX.writeFile(workbook, nombreArchivo)
}

  // Handler simplificado para sincronizar con SharePoint
  const handleSyncToSharePoint = async () => {
    if (!WEBHOOK_URL) {
      alert('No hay un webhook configurado internamente en el código.')

      return
    }

    if (selectedRows.length === 0) {
      alert('No hay registros seleccionados para vincular')

      return
    }

    setSharepointSyncing(true)

    try {
      const datosExcel = selectedRows.map((r) => procesarRegistro(r, nivel, true))

      const response = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datosExcel)
      })

      if (!response.ok) {
        throw new Error(`Error al enviar datos: ${response.status} ${response.statusText}`)
      }

      toast.success(`${selectedRows.length} registros enviados exitosamente a la Sheet`)
    } catch (error) {
      toast.error(`Error al vincular: ${error instanceof Error ? error.message : 'Error desconocido'}`)
    } finally {
      setSharepointSyncing(false)
    }
  }

  const handleFetch = () => setCredentialsModalOpen(true)

  const handleConfirmCredentials = (username: string, password: string) => {
    setTempCredentials({ username, password })
    setCredentialsModalOpen(false)
    setDateRangeModalOpen(true)
  }

  const handleConfirmDateRange = (desde: string, hasta: string) => {
    if (tempCredentials) {
      getData(tempCredentials.username, tempCredentials.password, desde, hasta)
      setDateRangeModalOpen(false)
      setTempCredentials(null)
    }
  }

  return (
    <div>
      <PeopleToolbar
        cargo={cargo}
        columns={columns}
        fecha={fecha}
        loading={loading}
        nivel={nivel}
        query={query}
        selectedCount={selectedRows.length}
        sharepointConfigured={sharepointConfigured}
        sharepointSyncing={sharepointSyncing}
        sinContrato={sinContrato}
        total={filtered.length}
        onCargoChange={setCargo}
        onColumnsChange={setColumns}
        onDeselectAll={() => toggleAll(false)}
        onDownload={handleDownload}
        onFechaChange={setFecha}
        onFetch={handleFetch}
        onNivelChange={setNivel}
        onQueryChange={setQuery}
        onSelectAll={() => toggleAll(true)}
        onSinContratoChange={setSinContrato}
        onSyncToSharePoint={handleSyncToSharePoint}
      />

      <CredentialsModal loading={loading} open={credentialsModalOpen} onConfirm={handleConfirmCredentials} onOpenChange={setCredentialsModalOpen} />

      <DateRangeModal loading={loading} open={dateRangeModalOpen} onConfirm={handleConfirmDateRange} onOpenChange={setDateRangeModalOpen} />

      {error ? (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}

      {rows.length ? (
        <PeopleTable nivel={nivel} rows={filtered} selected={selected} visibleColumns={visibleColumns} onToggleAll={toggleAll} onToggleOne={toggleOne} />
      ) : (
        <p className="text-sm text-neutral-600">Pulsa el Obtener datos para cargar la tabla.</p>
      )}
    </div>
  )
}
