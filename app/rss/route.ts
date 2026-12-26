import { getWritingPosts } from '@/lib/journal-posts'
import { NextResponse } from 'next/server'

function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
}

export async function GET() {
  const posts = await getWritingPosts()
  const publishedPosts = posts.filter(p => p.published)
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://musafir.codes'

  const rss = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Musafir Codes</title>
    <description>Engineering notes from Musafir Codes</description>
    <link>${baseUrl}</link>
    <atom:link href="${baseUrl}/rss" rel="self" type="application/rss+xml" />
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    ${publishedPosts
      .map(
        (post) => `    <item>
      <title>${escapeXml(post.title)}</title>
      <description>${escapeXml(post.description || "")}</description>
      <link>${baseUrl}/blog/${post.slug}</link>
      <guid isPermaLink="true">${baseUrl}/blog/${post.slug}</guid>
      <pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>
    </item>`
      )
      .join('\n')}
  </channel>
</rss>`

  return new NextResponse(rss, {
    headers: {
      'Content-Type': 'application/xml',
    },
  })
}



