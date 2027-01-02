import type { Metadata } from 'next';
import type { WritingPost } from '@/lib/journal-posts';
import { editions } from '@/app/ai-radar/editions';
import { dailyEditionPath } from '@/app/ai-radar/periods';

// All search and citation metadata refers to the public canonical site, never a preview.
export const SITE_URL = 'https://musafir.codes';
export const ABOUT_URL = `${SITE_URL}/about`;
export const AUTHOR_PROFILES = [
  { label: 'GitHub', url: 'https://github.com/AryaAshish' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/aryanashish/' },
  { label: 'X', url: 'https://x.com/theashisharyan' },
  { label: 'Instagram', url: 'https://www.instagram.com/musafir.codes/' },
  { label: 'YouTube', url: 'https://www.youtube.com/@musafir.codes.ashish' },
  { label: 'Medium', url: 'https://medium.com/@aryan971998' },
  { label: 'LeetCode', url: 'https://leetcode.com/u/aryanAshish/' },
] as const;
export const AUTHOR = {
  '@type': 'Person',
  '@id': `${ABOUT_URL}#ashish-aryan`,
  name: 'Ashish Aryan',
  alternateName: 'Ashish Aryan Pandey',
  url: ABOUT_URL,
  description: 'Software engineer in technology incubation at NetApp and writer of Musafir Codes. Independent interests include AI engineering, agent systems, backend engineering, storage and distributed systems.',
  jobTitle: 'Member of Technical Staff 3',
  worksFor: { '@type': 'Organization', name: 'NetApp' },
  sameAs: AUTHOR_PROFILES.map(profile => profile.url),
} as const;

export const PUBLIC_PAGES = [
  { path: '/', title: 'Musafir Codes', description: 'Software, field notes and writing by Ashish Aryan.' },
  { path: '/about', title: 'About Ashish Aryan', description: 'Software engineer in technology incubation at NetApp, independent AI engineering writing, projects and field notes.' },
  { path: '/experience', title: 'Career history', description: 'Career chronology: NetApp since September 2026, prior Go backend services, event-driven systems, web applications and Android/mobile products.' },
  { path: '/blog', title: 'Writing', description: 'Reviewed technical articles and papers.' },
  { path: '/ai-radar', title: 'AI Radar', description: 'Source-backed daily AI engineering updates and a dated archive.' },
  { path: '/software', title: 'Software', description: 'Engineering projects and technical writing.' },
  { path: '/life-notes', title: 'Life notes', description: 'Public field notes and poetry.' },
  { path: '/projects/fittrack', title: 'FitTrack', description: 'Public overview of the FitTrack project.' },
  { path: '/contact', title: 'Contact', description: 'Contact information and enquiries.' },
] as const;

export function canonicalUrl(path: string): string {
  return new URL(path, SITE_URL).href;
}

export function radarArchivePaths(): string[] {
  const dates = [...new Set(editions.map(edition=>edition.date))].sort().reverse();
  return dates.slice(1).map(dailyEditionPath);
}

export function articleUrl(post: Pick<WritingPost, 'slug'>): string {
  return canonicalUrl(`/blog/${post.slug}`);
}

// Deliberately exclude preview drafts and all unreviewed historical archives.
export function isPublicSearchPost(post: WritingPost): boolean {
  return post.published === true
    && (post.kind === 'article' || post.kind === 'paper')
    && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug);
}

export function getPublicSearchPosts(posts: readonly WritingPost[]): WritingPost[] {
  return posts.filter(isPublicSearchPost);
}

function publishedDate(post: WritingPost): string | undefined {
  // A calendar day is what the source declares. Do not invent a publication time.
  const value = post.publishedAt;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date.toISOString().slice(0, 10) : undefined;
}

function publicImageUrl(image: string | undefined): string | undefined {
  if (!image) return undefined;
  try {
    const url = new URL(image, SITE_URL);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function publicArticleMetadata(post: WritingPost): Metadata | undefined {
  if (!isPublicSearchPost(post)) return;
  const url = articleUrl(post);
  const image = publicImageUrl(post.image);
  const date = publishedDate(post);
  return {
    authors: [{ name: AUTHOR.name, url: AUTHOR.url }],
    alternates: { canonical: url },
    openGraph: {
      type: 'article', siteName: 'Musafir', url,
      title: post.title, description: post.description,
      authors: [AUTHOR.url],
      ...(date ? { publishedTime: date } : {}),
      ...(image ? { images: [image] } : {}),
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title: post.title,
      description: post.description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export function publicArticleSchema(post: WritingPost) {
  if (!isPublicSearchPost(post)) return undefined;
  const url = articleUrl(post);
  const image = publicImageUrl(post.image);
  const date = publishedDate(post);
  return {
    '@context': 'https://schema.org',
    '@type': post.kind === 'paper' ? 'Article' : 'BlogPosting',
    '@id': `${url}#article`,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    headline: post.title,
    ...(post.description ? { description: post.description } : {}),
    ...(date ? { datePublished: date } : {}),
    ...(image ? { image } : {}),
    author: { ...AUTHOR },
    inLanguage: 'en',
    isPartOf: { '@type': 'WebSite', name: 'Musafir Codes', url: SITE_URL },
  };
}

export function authorProfileSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': ABOUT_URL,
    url: ABOUT_URL,
    mainEntity: AUTHOR,
  };
}

// Keep content-derived values from breaking out of the script element.
export function serializeJsonLd(value: object): string {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

function markdownText(value: string): string {
  return value.replace(/\s+/g, ' ').trim().replace(/[\\\[\]]/g, '\\$&');
}

// Optional llms.txt discovery aid, not a special ranking mechanism or training permission.
export function renderLlmsTxt(posts: readonly WritingPost[]): string {
  const pageLines = PUBLIC_PAGES.map(page => `- [${page.title}](${canonicalUrl(page.path)}): ${page.description}`);
  const radarLines = radarArchivePaths().map(path=>`- [AI Radar · ${path.split('=')[1]}](${canonicalUrl(path)})`);
  const articleLines = getPublicSearchPosts(posts).map(post => {
    const description = markdownText(post.description);
    return `- [${markdownText(post.title)}](${articleUrl(post)})${description ? `: ${description}` : ''}`;
  });
  return [
    '# Musafir Codes',
    '',
    '> Ashish Aryan’s personal website: engineering, experiments, writing and field notes.',
    '',
    'This index describes public, reviewed material. Use the linked original pages for the full text, sources, publication dates and limitations.',
    '',
    '## Technical writing',
    '',
    ...articleLines,
    '',
    ...(radarLines.length ? ['## AI Radar archive', '', ...radarLines, ''] : []),
    '## Other public pages',
    '',
    ...pageLines,
    '',
  ].join('\n');
}
