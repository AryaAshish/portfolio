import copy from '@/content/public-editorial.json';
import Link from 'next/link';
import { getWritingPosts } from '@/lib/journal-posts';
import styles from './Writing.module.css';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Writing',
  description: copy.writingDeck,
  alternates: { canonical: "https://musafir.codes/blog" },
};

async function getPosts() {
  const posts = await getWritingPosts();
  return posts;
}

export default async function BlogPage() {
  const posts = await getPosts();

  const papers = posts.filter(p => p.kind === 'paper');
  const articles = posts.filter(p => p.kind === 'article');

  return (
    <div className={styles.container}>
      <header>
        <p className={styles.eyebrow}>Software</p>
        <h1>Writing</h1>
        <p className={styles.subtitle}>{copy.writingDeck}</p>
        <Link href="#projects" className={styles.eyebrow}>Explore projects ↓</Link>
      </header>

      <section aria-labelledby="radar-heading">
        <h2 id="radar-heading">AI Radar</h2>
        <ul className={styles.list}><li className={styles.item}>
          <Link href="/ai-radar" className={styles.link}>
            <span className={styles.title}>The daily signal ↗</span>
            <span className={styles.itemDescription}>A source-backed brief on AI engineering, with daily, weekly and monthly reading views.</span>
          </Link>
        </li></ul>
      </section>

      {posts.length === 0 && <p>Nothing published here yet.</p>}

      {papers.length > 0 && (
        <section>
          <h2>Papers</h2>
          <ul className={styles.list}>
            {papers.map(post => (
              <li key={post.slug} className={styles.item}>
                <Link href={`/blog/${post.slug}`} className={styles.link}>
                  <span className={styles.title}>{post.title}</span>
                  {post.description && <span className={styles.itemDescription}>{post.description}</span>}
                  {!post.published && <span className={styles.badge}>Draft preview</span>}
                  {post.published && post.status && <span className={styles.badge}>{post.status}</span>}
                  <time className={styles.date} dateTime={post.date}>{new Date(post.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}</time>
                  {post.readingTime > 0 && (
                    <span className={styles.meta}>
                      {Math.round(post.readingTime)} min read
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {articles.length > 0 && (
        <section>
          <h2>Articles</h2>
          <ul className={styles.list}>
            {articles.map(post => (
              <li key={post.slug} className={styles.item}>
                <Link href={`/blog/${post.slug}`} className={styles.link}>
                  <span className={styles.title}>{post.title}</span>
                  {post.description && <span className={styles.itemDescription}>{post.description}</span>}
                  {!post.published && <span className={styles.badge}>Draft preview</span>}
                  {post.published && post.status && <span className={styles.badge}>{post.status}</span>}
                  <time className={styles.date} dateTime={post.date}>{new Date(post.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}</time>
                  {post.readingTime > 0 && (
                    <span className={styles.meta}>
                      {Math.round(post.readingTime)} min read
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section id="projects" aria-labelledby="projects-heading">
        <h2 id="projects-heading">Projects</h2>
        <ul className={styles.list}>
          <li id="agent-wizard" className={styles.item}>
            <Link href="https://github.com/AryaAshish/agent-wizard" className={styles.link} target="_blank" rel="noopener noreferrer">
              <span className={styles.title}>Agent Wizard ↗</span>
              <span className={styles.itemDescription}>Install shared agent skills from Git, pin revisions, and detect configuration drift.</span>
            </Link>
          </li>
          <li id="fittrack" className={styles.item}>
            <Link href="/projects/fittrack" className={styles.link}>
              <span className={styles.title}>FitTrack</span>
              <span className={styles.itemDescription}>A workout journal that keeps training plans alongside actual sessions.</span>
            </Link>
          </li>
        </ul>
      </section>
    </div>
  );
}
