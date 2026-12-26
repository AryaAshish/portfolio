import React from 'react';
import JournalPageShell from '@/components/JournalPageShell';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <JournalPageShell>
      {children}
    </JournalPageShell>
  );
}
