import { parseQuery } from '@/lib/server/params';
import { liveMovies } from '@/lib/server/tmdb';
import { withFallback } from '@/lib/server/withFallback';

export async function GET(request: Request) {
  return Response.json(
    await withFallback('movie', parseQuery(request.url), process.env.TMDB_API_KEY, liveMovies),
  );
}
