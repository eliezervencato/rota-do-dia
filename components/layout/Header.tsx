'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { LogOut, Bell, Settings } from 'lucide-react'

interface HeaderProps {
  email: string
  alertas?: number
  onAbrirConfig?: () => void
}

export default function Header({ email, alertas = 0, onAbrirConfig }: HeaderProps) {
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const nomeUsuario = email.split('@')[0]

  return (
    <header className="bg-white border-b border-gray-200 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">

        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
              <path d="M12 2C10.34 2 9 3.34 9 5v1H7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-2V5c0-1.66-1.34-3-3-3zm0 1.5c.83 0 1.5.67 1.5 1.5v1h-3V5c0-.83.67-1.5 1.5-1.5zM8 11.5a.75.75 0 0 1 .75-.75h6.5a.75.75 0 0 1 0 1.5h-6.5A.75.75 0 0 1 8 11.5zm0 3a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5A.75.75 0 0 1 8 14.5z"/>
            </svg>
          </div>
          <span className="text-base font-semibold text-gray-900">Rota do Dia</span>
        </div>

        <div className="flex items-center gap-3">
          {alertas > 0 && (
            <div className="flex items-center gap-1.5 bg-red-50 text-red-600 text-xs font-medium px-2.5 py-1 rounded-full border border-red-200">
              <Bell size={12} />
              {alertas} {alertas === 1 ? 'alerta' : 'alertas'}
            </div>
          )}

          <span className="text-sm text-gray-500 hidden sm:block">
            {nomeUsuario}
          </span>

          {onAbrirConfig && (
            <button
              onClick={onAbrirConfig}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition px-2 py-1 rounded-lg hover:bg-gray-100"
            >
              <Settings size={15} />
              <span className="hidden sm:block">Config</span>
            </button>
          )}

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition px-2 py-1 rounded-lg hover:bg-gray-100"
          >
            <LogOut size={15} />
            <span className="hidden sm:block">Sair</span>
          </button>
        </div>

      </div>
    </header>
  )
}