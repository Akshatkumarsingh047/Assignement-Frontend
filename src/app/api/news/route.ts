import { liveNews } from '@/lib/server/newsApi';
import { parseQuery } from '@/lib/server/params';
import { withFallback } from '@/lib/server/withFallback';

export async function GET(request: Request) {
  return Response.json(
    await withFallback('news', parseQuery(request.url), process.env.NEWS_API_KEY, liveNews),
  );
}
