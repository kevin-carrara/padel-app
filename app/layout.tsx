import type { Metadata, Viewport } from 'next'
import { Montserrat, Inter } from 'next/font/google'
import { GeistSans } from 'geist/font/sans'
import { Toaster } from '@/components/ui/sonner'
import './globals.css'

const montserrat = Montserrat({
  variable: '--font-montserrat',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
})

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
})

export const metadata: Metadata = {
  title: { default: 'AJ Padel Club', template: '%s | AJ Padel Club' },
  description: 'Reserva tu cancha de padel en segundos.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'AJ Padel Club',
  },
  formatDetection: { telephone: false },
}

export const viewport: Viewport = {
  themeColor: '#051424',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${montserrat.variable} ${inter.variable} ${GeistSans.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#051424] text-[#d4e4fa]">
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#FFFFFF',
              border: '1px solid rgba(52,37,47,0.1)',
              color: '#34252F',
              fontFamily: 'var(--font-montserrat)',
              fontSize: '14px',
              borderRadius: '16px',
              boxShadow: '0 4px 16px rgba(52,37,47,0.1)',
            },
          }}
        />
      </body>
    </html>
  )
}