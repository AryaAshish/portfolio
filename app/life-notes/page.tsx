import Link from 'next/link';
import Image from 'next/image';
import JournalPageShell from '@/components/JournalPageShell';
import copy from '@/content/public-editorial.json';
import { stories, poems } from '@/content/public-field-notes';
import styles from '@/components/PublicChapters.module.css';

export const metadata = {
  title: 'Life',
  description: copy.storiesDeck,
  alternates: { canonical: 'https://musafir.codes/life-notes' },
};

export default function LifeNotesPage() {
  return (
    <JournalPageShell>
      <article className={styles.chapter}>
        <header className={styles.heading}>
          <h1>Life</h1>
          <p>{copy.storiesDeck}</p>
        </header>

        <nav aria-label="Table of contents">
          <Link href="/?public=1#field-notes">See the illustrated field notes</Link>
        </nav>

        <div>
          {stories.map(([image, topic, title, paragraphs], index) => (
            <section key={title} id={['ride', 'summit', 'poem'][index]} className={styles.entry}>
              <small>{topic}</small>
              <h2>{title}</h2>
              {paragraphs.map(line => <p key={line}>{line}</p>)}
              {index < 2 && (
                <figure className={styles.media}>
                  <Image
                    src={index === 1 ? '/story/summit.jpg' : `/story/${image}.png`}
                    alt={index === 1 ? 'Ashish holding the Indian flag on a snowy summit, his shadow stretched across the slope' : 'Ink illustration of Ashish riding a motorcycle'}
                    width={index === 1 ? 1200 : 768}
                    height={index === 1 ? 1600 : 448}
                    sizes="(max-width: 760px) 94vw, 46rem"
                  />
                </figure>
              )}
              {index === 0 && <Link href="/?public=1#field-notes">See the ink illustrations</Link>}
              {index === 2 && <Link href="#kaisi-umr">Read the poem</Link>}
            </section>
          ))}
          <section id="poetry" className={styles.entry}>
            <h2>Poetry</h2>

            {poems.map(([name, verse]) => (
              name === 'Kaisi umr' ? (
                <section key={name} id="kaisi-umr">
                  <h3>{name}</h3>
                  <p className={styles.verse} lang="hi-Latn">{verse}</p>
                </section>
              ) : (
                <details key={name}>
                  <summary>{name}</summary>
                  <p className={styles.verse} lang="hi-Latn">{verse}</p>
                </details>
              )
            ))}
          </section>
        </div>

      </article>
    </JournalPageShell>
  );
}
