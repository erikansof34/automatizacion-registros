'use client'

import type React from 'react'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface CredentialsModalProps {
  open: boolean
  loading?: boolean
  onConfirm: (username: string, password: string) => void
  onOpenChange: (open: boolean) => void
}

export function CredentialsModal({ open, loading, onConfirm, onOpenChange }: CredentialsModalProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const handleConfirm = () => {
    if (!username.trim() || !password.trim()) {
      alert('Por favor ingresa usuario y contraseña')

      return
    }

    onConfirm(username, password)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && username.trim() && password.trim()) {
      handleConfirm()
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Credenciales de acceso</DialogTitle>
          <DialogDescription>Ingresa tus credenciales para consultar los datos del sistema.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="username">Usuario</Label>
            <Input disabled={loading} id="username" placeholder="Ingresa tu usuario" type="text" value={username} onChange={(e) => setUsername(e.target.value)} onKeyDown={handleKeyDown} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Contraseña</Label>
            <Input disabled={loading} id="password" placeholder="Ingresa tu contraseña" type="password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={handleKeyDown} />
          </div>
        </div>
        <DialogFooter>
          <Button disabled={loading} variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button disabled={loading} onClick={handleConfirm}>
            {loading ? 'Cargando...' : 'Continuar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
