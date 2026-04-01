
import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Orbitax',
  description:
    'Catalogo visual con Supabase, panel admin, gestion de productos y subida de imagenes.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
