'use client'

import { useState, useEffect } from 'react'
import { LogOut } from 'lucide-react'

import { PeopleCard } from '@/components/people/people-card'
import { Button } from '@/components/ui/button'
import { LoginForm } from '@/components/login-form'

export default function Page() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // Verificar si hay una sesión guardada al cargar
  useEffect(() => {
    const authStatus = localStorage.getItem('isAuthenticated')

    if (authStatus === 'true') {
      setIsAuthenticated(true)
    }

    setIsLoading(false)
  }, [])

  const handleLoginSuccess = () => {
    setIsAuthenticated(true)
    localStorage.setItem('isAuthenticated', 'true')
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    localStorage.removeItem('isAuthenticated')
    localStorage.removeItem('username')
    localStorage.removeItem('password')
  }

  // Mostrar loading mientras verifica la sesión
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="text-gray-600">Cargando...</p>
        </div>
      </div>
    )
  }

  // Mostrar login si no está autenticado
  if (!isAuthenticated) {
    return <LoginForm onLoginSuccess={handleLoginSuccess} />
  }

  // Mostrar la aplicación si está autenticado
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white shadow-sm">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Sistema de Gestión SOFACTIA</h1>
            <p className="text-sm text-gray-600">Panel de administración de usuarios</p>
          </div>
          <Button className="gap-2 bg-transparent" variant="outline" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Cerrar Sesión
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <PeopleCard />
      </main>
    </div>
  )
}
