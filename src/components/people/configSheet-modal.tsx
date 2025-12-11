'use client'

import { useState, useEffect } from 'react'
import { Link2, Save, Trash2, HelpCircle } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'

// 🔒 Webhook interno (no editable)
const INTERNAL_WEBHOOK_URL = 'https://sofactia.app.n8n.cloud/webhook/sync-data'

// LocalStorage keys
const STORAGE_SEGOVIA = 'sheet-url-segovia'
const STORAGE_MARMATO = 'sheet-url-marmato'

// Props
interface SharePointConfigModalProps {
  onConfigSaved: (segoviaSheet: string, marmatoSheet: string, internalWebhook: string) => void
}

export function SharePointConfigModal({ onConfigSaved }: SharePointConfigModalProps) {
  const [open, setOpen] = useState(false)

  const [segoviaSheet, setSegoviaSheet] = useState('')
  const [marmatoSheet, setMarmatoSheet] = useState('')

  const [savedSegovia, setSavedSegovia] = useState<string | null>(null)
  const [savedMarmato, setSavedMarmato] = useState<string | null>(null)

  // Load from storage
  useEffect(() => {
    setSavedSegovia(localStorage.getItem(STORAGE_SEGOVIA))
    setSavedMarmato(localStorage.getItem(STORAGE_MARMATO))

    setSegoviaSheet(localStorage.getItem(STORAGE_SEGOVIA) || '')
    setMarmatoSheet(localStorage.getItem(STORAGE_MARMATO) || '')
  }, [])

  // Validar formato de URL de Google Sheets
  const isValidGoogleSheetUrl = (url: string): boolean => {
    const regex = /^https:\/\/docs\.google\.com\/spreadsheets\/d\/[a-zA-Z0-9-_]+/

    return regex.test(url.trim())
  }

  const handleSave = () => {
    if (!segoviaSheet.trim() || !marmatoSheet.trim()) {
      toast.error('Debes ingresar los enlaces de Google Sheets para Segovia y Marmato')

      return
    }

    // Validar que sean URLs válidas de Google Sheets
    if (!isValidGoogleSheetUrl(segoviaSheet)) {
      toast.error('El enlace de Segovia no es un Google Sheet válido')

      return
    }

    if (!isValidGoogleSheetUrl(marmatoSheet)) {
      toast.error('El enlace de Marmato no es un Google Sheet válido')

      return
    }

    // Save sheets
    localStorage.setItem(STORAGE_SEGOVIA, segoviaSheet.trim())
    localStorage.setItem(STORAGE_MARMATO, marmatoSheet.trim())

    setSavedSegovia(segoviaSheet.trim())
    setSavedMarmato(marmatoSheet.trim())

    // Return values to parent
    onConfigSaved(segoviaSheet.trim(), marmatoSheet.trim(), INTERNAL_WEBHOOK_URL)

    window.dispatchEvent(new CustomEvent('n8n-config-updated'))

    setOpen(false)
  }

  const handleClear = () => {
    localStorage.removeItem(STORAGE_SEGOVIA)
    localStorage.removeItem(STORAGE_MARMATO)

    setSavedSegovia(null)
    setSavedMarmato(null)

    setSegoviaSheet('')
    setMarmatoSheet('')

    window.dispatchEvent(new CustomEvent('n8n-config-updated'))
  }

  const hasSaved = savedSegovia || savedMarmato

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className={hasSaved ? 'bg-blue-600 text-white hover:bg-blue-700' : ''} size="default" variant={hasSaved ? 'default' : 'outline'}>
          <Link2 className="mr-2 h-4 w-4" />
          {hasSaved ? 'Configurado ✓' : 'Configurar Sheets'}
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Configurar enlaces de Google Sheets</DialogTitle>
          <DialogDescription>Ingresa los enlaces de los Sheets de Segovia y Marmato</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <Alert>
            <HelpCircle className="h-4 w-4" />
            <AlertDescription className="text-sm">
              <strong>Instrucciones:</strong>
              <ol className="mt-2 ml-4 list-decimal space-y-1">
                <li>Abre tu archivo de Google Sheets</li>
                <li>Haz clic en Compartir → Copiar enlace</li>
                <li>Pégalo aquí</li>
              </ol>
              <p className="text-muted-foreground mt-2 text-xs">El webhook de sincronización ya está configurado internamente.</p>
            </AlertDescription>
          </Alert>

          {/* SEGOVIA */}
          <div className="grid gap-2">
            <Label>Sheet Segovia</Label>
            <Input placeholder="https://docs.google.com/spreadsheets/d/..." type="url" value={segoviaSheet} onChange={(e) => setSegoviaSheet(e.target.value)} />
          </div>

          {/* MARMATO */}
          <div className="grid gap-2">
            <Label>Sheet Marmato</Label>
            <Input placeholder="https://docs.google.com/spreadsheets/d/..." type="url" value={marmatoSheet} onChange={(e) => setMarmatoSheet(e.target.value)} />
          </div>

          {(savedSegovia || savedMarmato) && (
            <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm">
              {savedSegovia && (
                <>
                  <p className="font-medium text-green-800">✓ Sheet Segovia configurado</p>
                  <p className="mb-2 text-xs break-all text-green-600">{savedSegovia}</p>
                </>
              )}
              {savedMarmato && (
                <>
                  <p className="font-medium text-green-800">✓ Sheet Marmato configurado</p>
                  <p className="text-xs break-all text-green-600">{savedMarmato}</p>
                </>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          {hasSaved && (
            <Button size="sm" variant="destructive" onClick={handleClear}>
              <Trash2 className="mr-2 h-4 w-4" />
              Eliminar todo
            </Button>
          )}
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>
            <Save className="mr-2 h-4 w-4" />
            Guardar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
