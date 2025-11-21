import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Open World Game',
  description: 'GTA-style open world game in the browser',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
