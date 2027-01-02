import Link from 'next/link';
import styles from './JournalPages.module.css';

export default function JournalPageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.editorial + ' journal-secondary'}>
      <nav aria-label="Journal" className={styles.nav + " max-w-6xl mx-auto px-6 py-2 border-b border-gray-200 [&>a]:min-h-11 [&>a]:inline-flex [&>a]:items-center"}>
        <Link href='/?public=1'>musafir.codes</Link>
        <Link href='/blog'>Software</Link>
        <Link href='/ai-radar'>AI Radar</Link>
        <Link href='/life-notes'>Life</Link>
        <Link href='/about'>About</Link>
      </nav>
      {children}
      <footer className={styles.footer}>
        <Link href='/?public=1'>Musafir Codes</Link>
        <Link href='/contact'>Get in touch</Link>
      </footer>
    </div>
  );
}
