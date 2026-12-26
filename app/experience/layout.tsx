import type { ReactNode } from 'react'
import JournalPageShell from '@/components/JournalPageShell'

export default function Layout({ children }: { children: ReactNode }) {
  return <JournalPageShell>{children}</JournalPageShell>
}
