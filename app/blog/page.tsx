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
  const archive = posts.filter(p => p.kind === 'archive');

  return (
    <div className={styles.container}>
      <header>
        <Link href="/software" className={styles.eyebrow}>Software</Link>
        <h1>Writing</h1>
        <p className={styles.subtitle}>{copy.writingDeck}</p>
      </header>

      {posts.length === 0 && <p>Nothing published here yet.</p>}

      {papers.length > 0 && (
        <section>
          <h2>Papers</h2>
          <ul className={styles.list}>
            {papers.map(post => (
              <li key={post.slug} className={styles.item}>
                <Link href={`/blog/${post.slug}`} className={styles.link}>
                  <span className={styles.title}>{post.title}</span>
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

      {archive.length > 0 && (
        <section>
          <h2>Archive</h2>
          <p>Earlier writing retained with editorial context.</p>
          <ul className={styles.list}>
            {archive.map(post => (
              <li key={post.slug} className={styles.item}>
                <Link href={`/blog/${post.slug}`} className={styles.link}>
                  <span className={styles.title}>{post.title}</span>
                  {!post.published && <span className={styles.badge}>Draft preview</span>}
                  {post.published && post.status && <span className={styles.badge}>{post.status}</span>}
                  <time className={styles.date} dateTime={post.date}>{new Date(post.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}</time>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
