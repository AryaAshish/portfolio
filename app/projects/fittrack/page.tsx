import JournalPageShell from '@/components/JournalPageShell';
import styles from '@/components/PublicChapters.module.css';
export default function FitTrackProject() {
return (
  <JournalPageShell>
    <article className={styles.chapter}>
  <header className={styles.heading}>
    <small>Software / FitTrack</small>
    <h1>FitTrack</h1>
    <p className="text-stone-600 mt-2">A workout planner and training log in one place.</p>
  </header>

  <section className="space-y-4">
    <div className="flex items-center gap-2 text-sm font-medium text-stone-800">
      <span className="w-2 h-2 rounded-full bg-stone-400"></span>
      Plan the week. Log the session.
    </div>
    <p className="text-stone-600">Planning a workout and remembering what I actually did are two different jobs.</p>
  </section>

  <section className="space-y-4">
    <div className="flex items-center gap-2 text-sm font-medium text-stone-800">
      <span className="w-2 h-2 rounded-full bg-stone-400"></span>
      A week of training
    </div>
    <ol className="list-decimal list-inside space-y-2 text-stone-600 ml-4">
      <li>Plan a weekly split</li>
      <li>Choose exercises</li>
      <li>Record a completed session</li>
    </ol>
  </section>

  <section className="space-y-4">
    <div className="flex items-center gap-2 text-sm font-medium text-stone-800">
      <span className="w-2 h-2 rounded-full bg-stone-400"></span>
      After the session
    </div>
    <p className="text-stone-600">The planner and training log capture the split, exercises and sessions.</p>
  </section>

  <a href="/software#fittrack">Back to Software</a>
</article>
  </JournalPageShell>
);
}
