import { db } from '@/lib/db';
import type { BlogPost } from '@/types';
import { headers } from 'next/headers';
import { readdir, readFile } from 'node:fs/promises';
import path from 'path';
import matter from 'gray-matter';

export type WritingPost = BlogPost & {
  kind: 'paper' | 'article' | 'archive';
  status?: 'preprint' | 'working paper';
  pdf?: string;
  code?: string;
};

const LOCAL_DIR = path.resolve(process.cwd(), 'content/editorial');
const ALLOWED_HOSTS = ['localhost:3194', '127.0.0.1:3194'];

function isLocalPreviewEnabled(): boolean {
  const preview = process.env.MUSAFIR_LOCAL_PREVIEW;
  if (preview !== '1') return false;
  const host = headers().get('host') ?? '';
  return ALLOWED_HOSTS.includes(host);
}

const safeSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function validateDate(value: unknown): string | null {
  if (value instanceof Date) return Number.isFinite(value.getTime()) ? value.toISOString() : null;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value + 'T00:00:00.000Z');
  if (!Number.isFinite(date.getTime())) return null;
  const iso = date.toISOString();
  return iso.slice(0, 10) === value ? iso : null;
}

function httpsLink(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.startsWith('https://')) return;
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href;
  } catch {}
}

function calculateReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).length;
  const minutes = Math.ceil(words / 200);
  return minutes > 0 ? minutes : 1;
}

async function getLocalPosts(slug?: string): Promise<WritingPost[]> {
  const files = await readdir(LOCAL_DIR, { withFileTypes: true }).catch(() => []);
  const posts: WritingPost[] = [];
  const localPreview = isLocalPreviewEnabled();
  for (const entry of files) {
    if (!entry.isFile() || !entry.name.endsWith('.md')) continue;
    const fileSlug = entry.name.slice(0, -3);
    if (!safeSlug.test(fileSlug) || (slug && slug !== fileSlug)) continue;
    try {
      const file = await readFile(path.join(LOCAL_DIR, entry.name), 'utf8');
      if (!/^---\r?\n/.test(file)) continue;
      const { data, content } = matter(file);
      const date = validateDate(data.date);
      if (!date || typeof data.title !== 'string' || !data.title.trim() || !content.trim()) continue;
      const published = data.published === true;
      if (!published && !localPreview) continue;
      const kind = data.kind === 'paper' ? 'paper' : 'article';
      posts.push({
        slug: fileSlug, title: data.title.trim(),
        description: typeof data.description === 'string' ? data.description : '',
        content, date, publishedAt: date, published, kind,
        category: typeof data.category === 'string' ? data.category : kind,
        tags: Array.isArray(data.tags) ? data.tags.filter((tag: unknown): tag is string => typeof tag === 'string' && !!tag.trim()) : [],
        readingTime: calculateReadingTime(content),
        status: data.status === 'preprint' || data.status === 'working paper' ? data.status : undefined,
        pdf: httpsLink(data.pdf), code: httpsLink(data.code),
      });
    } catch {}
  }
  return posts;
}

// Explicit fallback for this repository-owned guide's existing public permalink.
export const guideSlug = 'android-activity-lifecycle-the-complete-guide-i-wish-i-had';

export function isReviewedWriting(post: WritingPost): boolean {
  return post.kind !== 'archive' || post.slug === guideSlug;
}
const guideFile = path.join(process.cwd(), 'content', 'blog', 'android-activity-lifecycle-complete-guide.mdx');

async function archiveGuide(): Promise<WritingPost | null> {
  try {
    const source = await readFile(guideFile, 'utf8');
    if (!/^---\r?\n/.test(source)) return null;
    const { data, content } = matter(source);
    const date = validateDate(data.publishedAt || data.date);
    if (data.published !== true || !date || typeof data.title !== 'string' || !content.trim()) return null;
    return {
      slug: guideSlug, title: data.title,
      description: typeof data.description === 'string' ? data.description : '',
      date, publishedAt: date, content, kind: 'archive', published: true,
      category: 'tech', tags: Array.isArray(data.tags) ? data.tags.filter((tag: unknown): tag is string => typeof tag === 'string') : [],
      readingTime: calculateReadingTime(content),
    };
  } catch {
    return null;
  }
}

function archive(post: BlogPost | null): WritingPost | null {
  if (!post || post.published !== true || !safeSlug.test(post.slug)) return null;
  return { ...post, kind: 'archive' };
}

export async function getWritingPosts(): Promise<WritingPost[]> {
  const [local, legacy, guide] = await Promise.all([getLocalPosts(), db.blog.getAll().catch(() => []), archiveGuide()]);
  const merged = new Map(local.map(post => [post.slug, post]));
  if (guide && !legacy.some(post => post.slug === guideSlug)) merged.set(guide.slug, guide);
  for (const record of legacy) {
    const post = archive(record);
    if (post) merged.set(post.slug, post);
  }
  return Array.from(merged.values()).filter(isReviewedWriting).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.slug.localeCompare(b.slug));
}

export async function getWritingPost(slug: string): Promise<WritingPost | null> {
  if (!safeSlug.test(slug)) return null;
  const record = await db.blog.getBySlug(slug).catch(() => null);
  const legacy = archive(record);
  if (legacy) return legacy;
  if (slug === guideSlug && record) return null;
  if (slug === guideSlug) {
    const guide = await archiveGuide();
    if (guide) return guide;
  }
  const [local] = await getLocalPosts(slug);
  return local ?? null;
}
