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
          <p>Notes on the questions behind my work, the experiments I run, and what the evidence tells me.</p>
          <Link href="/blog">Explore the writing</Link>
          <h3 id="ai-agents">AI agents, evaluation and context retrieval</h3>
          <p>Two experiments about the difference between a passing check and a verified result, and between faster retrieval and faster task completion.</p>
          <ul className={styles.researchLinks}>
            <li><Link href="/blog/who-tests-the-tests">Who tests the tests?</Link> Independent verification for AI-written code and tests.</li>
            <li><Link href="/blog/a-faster-lookup-doesnt-prove-a-faster-agent">A faster lookup doesn’t prove a faster agent</Link> Measuring retrieval and end-to-end agent performance separately.</li>
          </ul>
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
