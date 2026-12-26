import { MetadataRoute } from 'next'
import { getWritingPosts } from '@/lib/journal-posts'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://musafir.codes'

  const routes = [
    '',
    '/about',
    '/experience',
    '/blog',
    '/software',
    '/life-notes',
    '/projects/fittrack',
    '/contact',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: route === '' ? 1 : 0.8,
  }))

  const allPosts = await getWritingPosts()
  const posts = allPosts
    .filter(p => p.published)
    .map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: new Date(post.publishedAt),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }))

  return [...routes, ...posts]
}



