import type { Metadata, Viewport } from 'next'
import { SITE_URL } from '@/lib/public-search'
import { Inter, Playfair_Display } from 'next/font/google'
import './globals.css'
import { Navigation } from '@/components/Navigation'
import { Footer } from '@/components/Footer'
import { ServiceWorkerRegistration } from '@/components/ServiceWorkerRegistration'
import { JournalPermissionGate } from '@/components/JournalPermissionGate'
import { NotificationService } from '@/components/NotificationService'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

const playfair = Playfair_Display({
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  verification: { google: 'KgNP1oNogubLD7qdrrNXPwGIMuCn-zoM3mqmxhBBoAY', other: { 'msvalidate.01': '36C39A91F69745AA97C76B9EB7D6D6BC' } },
  title: {
    default: 'Musafir Codes | Ashish Aryan',
    template: '%s | Musafir',
  },
  description: 'Field notes from software, life, and the details worth keeping.',
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/logiimg.jpg', sizes: '32x32' },
    ],
    shortcut: '/logiimg.jpg',
    apple: '/apple-icon.png',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'Musafir',
  },
  twitter: {
    card: 'summary_large_image',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Musafir',
  },
  other: {
    'mobile-web-app-capable': 'yes',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen flex flex-col">
        <ServiceWorkerRegistration />
        <NotificationService />
        <Navigation />
        <main className="flex-1">{children}</main>
        <Footer />
        <JournalPermissionGate />
      </body>
    </html>
  )
}

