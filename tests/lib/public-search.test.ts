import { describe, expect, it, vi } from 'vitest';
import type { WritingPost } from '@/lib/journal-posts';
import {
  ABOUT_URL,
  AUTHOR,
  AUTHOR_PROFILES,
  SITE_URL,
  authorProfileSchema,
  getPublicSearchPosts,
  publicArticleMetadata,
  publicArticleSchema,
  renderLlmsTxt,
  serializeJsonLd,
} from '@/lib/public-search';

const sample: WritingPost = {
  slug: 'test-article',
  title: 'Test article',
  description: 'A public description.',
  content: 'Body.',
  date: '2026-12-26T00:00:00.000Z',
  publishedAt: '2026-12-26T00:00:00.000Z',
  readingTime: 1,
  category: 'Software',
  tags: [],
  published: true,
  kind: 'article',
};
const draft: WritingPost = { ...sample, slug: 'private-draft', description: 'PRIVATE-DRAFT-SENTINEL', published: false };
const archive: WritingPost = { ...sample, slug: 'old-unreviewed', description: 'ARCHIVE-SENTINEL', kind: 'archive' };
const invalid: WritingPost = { ...sample, slug: '../admin/private-path' };

vi.mock('@/lib/journal-posts', () => ({
  getWritingPosts: vi.fn(async () => [sample, draft, archive, invalid]),
}));

describe('public citation metadata', () => {
  it('uses a consistent canonical author and real publication date', () => {
    const article = publicArticleSchema(sample);
    expect(article).toMatchObject({
      '@type': 'BlogPosting',
      '@id': `${SITE_URL}/blog/test-article#article`,
      mainEntityOfPage: { '@id': `${SITE_URL}/blog/test-article` },
      headline: sample.title,
      author: { '@id': AUTHOR['@id'], name: AUTHOR.name, url: ABOUT_URL },
      datePublished: '2026-12-26',
    });
    expect(article).not.toHaveProperty('dateModified');
    expect(article).not.toHaveProperty('image');
    expect(authorProfileSchema()).toMatchObject({
      '@type': 'ProfilePage',
      mainEntity: AUTHOR,
    });
    expect(publicArticleMetadata(sample)).toMatchObject({
      alternates: { canonical: `${SITE_URL}/blog/test-article` },
      openGraph: { type: 'article', url: `${SITE_URL}/blog/test-article`, publishedTime: '2026-12-26' },
      twitter: { card: 'summary' },
    });
  });

  it('links the canonical person consistently to the verified public profiles', () => {
    const urls = [
      'https://github.com/AryaAshish',
      'https://www.linkedin.com/in/aryanashish/',
      'https://x.com/theashisharyan',
      'https://www.instagram.com/musafir.codes/',
      'https://www.youtube.com/@musafir.codes.ashish',
      'https://medium.com/@aryan971998',
      'https://leetcode.com/u/aryanAshish/',
    ];
    expect(AUTHOR_PROFILES.map(profile => profile.url)).toEqual(urls);
    expect(authorProfileSchema().mainEntity).toMatchObject({
      '@id': 'https://musafir.codes/about#ashish-aryan',
      name: 'Ashish Aryan',
      alternateName: 'Ashish Aryan Pandey',
      sameAs: urls,
      jobTitle: 'Member of Technical Staff 3',
      worksFor: { name: 'NetApp' },
    });
    expect(publicArticleSchema(sample)?.author).toEqual(authorProfileSchema().mainEntity);
  });

  it('labels papers as articles without suggesting peer review', () => {
    expect(publicArticleSchema({ ...sample, kind: 'paper', status: 'preprint' })).toMatchObject({
      '@type': 'Article',
    });
  });

  it('rejects drafts, legacy archives and invalid slugs across all surfaces', () => {
    for (const post of [draft, archive, invalid]) {
      expect(publicArticleSchema(post)).toBeUndefined();
      expect(publicArticleMetadata(post)).toBeUndefined();
    }
    expect(getPublicSearchPosts([draft, sample, archive, invalid])).toEqual([sample]);
    const index = renderLlmsTxt([draft, sample, archive, invalid]);
    expect(index).toContain(`${SITE_URL}/blog/test-article`);
    expect(index).not.toMatch(/PRIVATE-DRAFT-SENTINEL|ARCHIVE-SENTINEL|private-draft|old-unreviewed|private-path/);
    expect(index).not.toMatch(/musafir\.codes\/(?:admin|api|fittrack)(?:\/|\b)/);
    expect(index).toContain(`${SITE_URL}/projects/fittrack`);
  });

  it('renders sanitized JSON-LD and preserves the original content as data', () => {
    const input = { title: '</script><script>x</script>', suffix: '\u2028\u2029' };
    const serialized = serializeJsonLd(input);
    expect(serialized).not.toContain('</script>');
    expect(serialized).not.toContain('\u2028');
    expect(serialized).not.toContain('\u2029');
    expect(JSON.parse(serialized)).toEqual(input);
  });

  it('omits dates that are invalid and includes only valid public image URLs', () => {
    expect(publicArticleSchema({ ...sample, publishedAt: 'invalid' })).not.toHaveProperty('datePublished');
    expect(publicArticleSchema({ ...sample, image: '/example.png' })).toMatchObject({ image: `${SITE_URL}/example.png` });
    expect(publicArticleSchema({ ...sample, image: 'javascript:alert(1)' })).not.toHaveProperty('image');
  });

  it('serves a public-only sitemap without fabricated modification timestamps', async () => {
    const { default: sitemap } = await import('@/app/sitemap');
    const urls = await sitemap();
    expect(urls).toHaveLength(10);
    expect(urls).toContainEqual({ url: `${SITE_URL}/ai-radar` });
    expect(urls).toContainEqual({ url: `${SITE_URL}/blog/test-article` });
    expect(new Set(urls.map(entry => entry.url)).size).toBe(urls.length);
    expect(urls.every(entry => entry.url.startsWith(SITE_URL) && !entry.lastModified)).toBe(true);
    expect(urls.some(entry => /private-draft|old-unreviewed|private-path/.test(entry.url))).toBe(false);
  });

  it('serves the optional index as public-only plaintext', async () => {
    const { GET } = await import('@/app/llms.txt/route');
    const response = await GET();
    expect(response.headers.get('content-type')).toBe('text/plain; charset=utf-8');
    const text = await response.text();
    expect(text).toContain('# Musafir Codes');
    expect(text).toContain(`${SITE_URL}/ai-radar`);
    expect(text).toContain(`${SITE_URL}/blog/test-article`);
    expect(text).not.toMatch(/PRIVATE-DRAFT-SENTINEL|ARCHIVE-SENTINEL|private-draft|old-unreviewed|private-path/);
  });
});
