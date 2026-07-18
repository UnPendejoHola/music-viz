import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Music Viz 3D',
  description: 'Visualizador de musica 3D en tiempo real',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
