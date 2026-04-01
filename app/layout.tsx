import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Rota do Dia',
  description: 'Controle financeiro para motorista de app',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}