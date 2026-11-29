import { parseQuery } from '@/lib/server/params';
import { SAMPLE } from '@/lib/server/sampleData';

export const dynamic = 'force-dynamic';

const FIRST_DELAY_MS = 4000;
const INTERVAL_MS = 20000;

/** Server-Sent Events stream that publishes a new mock social post periodically. */
export function GET(request: Request) {
  const { categories } = parseQuery(request.url);
  const pool = SAMPLE.social.filter((p) => !categories.length || categories.includes(p.category));
  const encoder = new TextEncoder();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let count = 0;

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const publish = () => {
        const base = pool[count % pool.length];
        const post = {
          ...base,
          id: `live-${Date.now()}-${count}`,
          publishedAt: new Date().toISOString(),
        };
        count += 1;
        controller.enqueue(encoder.encode(`event: post\ndata: ${JSON.stringify(post)}\n\n`));
        timer = setTimeout(publish, INTERVAL_MS);
      };
      controller.enqueue(encoder.encode('retry: 10000\n\n'));
      timer = setTimeout(publish, FIRST_DELAY_MS);
      request.signal.addEventListener('abort', () => clearTimeout(timer));
    },
    cancel() {
      clearTimeout(timer);
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
