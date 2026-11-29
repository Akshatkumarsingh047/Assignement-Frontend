import { parseQuery } from '@/lib/server/params';
import { samplePage } from '@/lib/server/sampleProvider';

/** Mock social API: filters posts by category, followed hashtag, handle or search text. */
export async function GET(request: Request) {
  return Response.json(samplePage('social', parseQuery(request.url)));
}
