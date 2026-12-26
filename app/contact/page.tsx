import JournalPageShell from '@/components/JournalPageShell'
import styles from '@/components/PublicChapters.module.css'
import copy from '@/content/public-editorial.json'

export const metadata = {
  title: 'Contact',
  description: copy.contactDeck,
  alternates: { canonical: 'https://musafir.codes/contact' },
}

export default function ContactPage() {
  return (
    <JournalPageShell>
      <article className={styles.chapter}>
        <header className={styles.heading}>
          <h1>Say hello.</h1>
          <p>{copy.contactDeck}</p>
          <a href="mailto:hello@musafir.codes">hello@musafir.codes</a>
        </header>
      </article>
    </JournalPageShell>
  )
}
