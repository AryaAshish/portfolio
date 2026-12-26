'use client'
import { usePathname } from 'next/navigation'
import { NotificationPermission } from './NotificationPermission'
import { PWAInstallPrompt } from './PWAInstallPrompt'
export function JournalPermissionGate() {
  const path = usePathname()
  const journalRoute = !path || ['/', '/about', '/software', '/life-notes', '/experience', '/blog', '/contact', '/projects/fittrack'].includes(path) || path.startsWith('/blog/')
  if (journalRoute) return null
  return <>
    <PWAInstallPrompt />
    <NotificationPermission />
  </>
}
