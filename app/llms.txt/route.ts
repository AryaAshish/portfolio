import { getWritingPosts } from '@/lib/journal-posts';
import { renderLlmsTxt } from '@/lib/public-search';

export const dynamic = 'force-dynamic';

export async function GET() {
  const text = renderLlmsTxt(await getWritingPosts());
  return new Response(text, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
