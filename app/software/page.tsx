import Link from 'next/link';
import JournalPageShell from '@/components/JournalPageShell';
import styles from '@/components/PublicChapters.module.css';
import copy from '@/content/public-editorial.json';

export default function SoftwarePage() {
  return (
    <JournalPageShell>
      <article className={styles.chapter}>
        <header className={styles.heading}>
          <h1>Software</h1>
          <p>{copy.workDeck}</p>
          <Link href="/blog">Browse the writing</Link>
        </header>

        <h2>Projects</h2>

        <section className={styles.entry} id="agent-wizard">
          <h3>Agent Wizard</h3>
          <p>{copy.agentObservation}</p>
          <p>{copy.agentBuild}</p>
          <Link href="https://github.com/AryaAshish/agent-wizard" target="_blank" rel="noopener noreferrer">
            Agent Wizard on GitHub
          </Link>
        </section>

        <section className={styles.entry} id="fittrack">
          <h3>FitTrack</h3>
          <p>{copy.fitObservation}</p>
          <p>{copy.fitBuild}</p>
          <Link href="/projects/fittrack">
            See FitTrack
          </Link>
        </section>

        <section className={styles.entry} id="writing">
          <h2>Technical writing</h2>
          <p>My Android lifecycle guide starts with a deceptively simple question: what happens when you rotate the screen?</p>
          <Link href="/blog/android-activity-lifecycle-the-complete-guide-i-wish-i-had">Read the archived Android lifecycle guide</Link>
          <p><Link href="/blog">Browse all writing</Link></p>
        </section>
        <aside className={styles.entry} id="life-notes">
          <h2>Away from the keyboard</h2>
          <Link href="/life-notes">Read the field notes</Link>
        </aside>
      </article>
    </JournalPageShell>
  );
}

export const metadata = {
  title: 'Software',
  alternates: { canonical: 'https://musafir.codes/software' },
};
