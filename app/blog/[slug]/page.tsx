import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getWritingPost, guideSlug, isReviewedWriting } from '@/lib/journal-posts';
import type { Metadata } from 'next';
import { publicArticleMetadata, publicArticleSchema, serializeJsonLd } from '@/lib/public-search';
import { ServerMarkdownContent } from '@/components/ServerMarkdownContent';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { YouTubeEmbed } from '@/components/YouTubeEmbed';
import Image from 'next/image';
import styles from '../Writing.module.css';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: { slug: string };
}

async function getPost(slug: string) {
  const post = await getWritingPost(slug);
  if (!post) return null;

  // Validate date to ensure no fake dates
  const dateObj = new Date(post.date);
  if (isNaN(dateObj.getTime())) return null;

  return post;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const post = await getPost(params.slug);
  if (!post) return {};

  const isDraft = !post.published;

  return {
    title: post.title,
    description: post.description,
    // Canonical only for public posts
    ...(isDraft ? {} : {
      alternates: { canonical: `https://musafir.codes/blog/${post.slug}` }
    }),
    ...publicArticleMetadata(post),
    // Drafts and all legacy archives are excluded from indexing.
    ...(isDraft ? { robots: { index: false, follow: false } } :
      !isReviewedWriting(post) ? { robots: { index: false, follow: true } } : {})
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const slug = params.slug;
  const post = await getPost(slug);

  if (!post) {
    notFound();
  }

  const isDraft = !post.published;
  const schema = publicArticleSchema(post);

  return (
    <article className={styles.article}>
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />}
      <header>
        <Link href="/blog" className={styles.backLink}>All writing</Link>
        <h1>{post.title}</h1>
        {post.description && <p className={styles.subtitle}>{post.description}</p>}
        <div className={styles.meta}>
          <Link href="/about">Ashish Aryan</Link>
          {isDraft && <span className={styles.badge}>Draft preview</span>}
          {!isDraft && <span className={styles.badge}>{post.kind === 'archive' ? (post.slug === guideSlug ? 'Archive · editorial note' : 'Historical · unreviewed') : (post.status ?? 'Published')}</span>}
          {post.kind === 'paper' && <span>Paper</span>}
          <time dateTime={post.date}>{new Date(post.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}</time>
          {post.readingTime > 0 && (
            <span>
              {Math.max(1, Math.round(post.readingTime))} min read
            </span>
          )}
        </div>
      </header>

      {(post.pdf || post.code) && (
        <ul className={styles.resources} aria-label="Paper resources">
          {post.pdf && <li><a href={post.pdf}>Read PDF</a></li>}
          {post.code && <li><a href={post.code}>View code</a></li>}
        </ul>
      )}
      {post.image && <div className={styles.media}><Image src={post.image} alt={post.title} width={1200} height={630} unoptimized={post.image.includes('supabase.co')} /></div>}
      {post.kind === 'archive' && (
        <aside className={styles.prose} aria-label="Editorial note">
          {post.slug === guideSlug ? (
            <>
              <h2>Archive note · December 2026</h2>
              <p>This guide was written in 2025. Do not run persistence, network calls or database transactions in <code>onPause</code>; persist user data at an appropriate point and delegate blocking I/O off the main thread. A <code>viewModelScope.launch</code> uses the main dispatcher by default and belongs to the ViewModel; the repository should provide main-safe suspend functions. Rotation normally recreates the Activity unless the app handles the configuration change itself. A ViewModel survives configuration changes, not process death; use saved state for small UI state and durable storage for application data. Code snippets are illustrative rather than a drop-in implementation; avoid retaining Activity references globally.</p>
              <p>Current Android documentation: <a href="https://developer.android.com/guide/components/activities/activity-lifecycle">Activity lifecycle</a>, <a href="https://developer.android.com/kotlin/coroutines/coroutines-best-practices">coroutine best practices</a>, and <a href="https://developer.android.com/topic/libraries/architecture/viewmodel">ViewModel</a>.</p>
            </>
          ) : (
            <p><strong>Historical note.</strong> This older article is retained at its original address. It has not been reviewed for accuracy or completeness against current guidance.</p>
          )}
        </aside>
      )}
      <div className={styles.prose}>
        {post.kind === 'archive' ? (
          <ServerMarkdownContent content={post.content.replace(/^\s*#\s+([^\n]+)\n/, (line, title) => title.trim() === post.title.trim() ? '' : line)} />
        ) : (
          <ReactMarkdown skipHtml remarkPlugins={[remarkGfm]} components={{
            h1: ({ children }) => String(children).trim() === post.title.trim() ? null : <h2>{children}</h2>,
            pre: ({ children }) => <pre tabIndex={0}>{children}</pre>,
            table: ({ children }) => <div className={styles.tableScroll} role="region" aria-label="Scrollable article table" tabIndex={0}><table>{children}</table></div>,
          }}>
            {post.content}
          </ReactMarkdown>
        )}
      </div>

      {/* Optional Media Handling */}
      {post.videoUrl && (
        <div className={styles.media}>
          <YouTubeEmbed videoId={post.videoUrl.split('v=')[1]?.split('&')[0] || post.videoUrl} title={post.title} />
        </div>
      )}

      {/* Tags */}
      {post.tags && post.tags.length > 0 && (
        <footer className={styles.tags}>
          {post.tags.map(tag => (
            <span key={tag} className={styles.tag}>{tag}</span>
          ))}
        </footer>
      )}
    </article>
  );
}
