import type { MetadataRoute } from 'next';
import { getWritingPosts } from '@/lib/journal-posts';
import { articleUrl, canonicalUrl, getPublicSearchPosts, PUBLIC_PAGES, radarArchivePaths } from '@/lib/public-search';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes = PUBLIC_PAGES.map(page => ({
    url: canonicalUrl(page.path),
    // A lastmod timestamp belongs here only when the page's actual revision is known.
  }));

  const posts = getPublicSearchPosts(await getWritingPosts()).map(post => ({
    url: articleUrl(post),
    // The source records publication date but not the date of the last content revision.
    // Omit lastmod rather than assert that an edited article has never changed.
  }));

  return [...routes, ...posts, ...radarArchivePaths().map(path => ({ url: canonicalUrl(path) }))];
}
