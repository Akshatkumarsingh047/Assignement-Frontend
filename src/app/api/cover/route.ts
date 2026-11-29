import { CATEGORIES, type Category } from '@/types/content';

const HUES: Record<Category, number> = {
  technology: 232,
  sports: 150,
  finance: 38,
  entertainment: 320,
  health: 352,
  science: 192,
};

/** Generates abstract SVG artwork so sample cards have images without third-party requests. */
export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const requested = params.get('category') as Category;
  const category = CATEGORIES.includes(requested) ? requested : 'technology';
  const seed = Math.abs(Number.parseInt(params.get('seed') ?? '0', 10) || 0);
  const type = params.get('type');
  const hue = HUES[category] + (seed % 5) * 7;
  const x = 90 + ((seed * 97) % 420);

  const motif =
    type === 'movie'
      ? `<circle cx="${x}" cy="150" r="120" fill="white" opacity=".14"/><path d="M275 140 355 188 275 236Z" fill="white" opacity=".85"/>`
      : type === 'social'
        ? `<rect x="${x - 60}" y="80" width="260" height="130" rx="40" fill="white" opacity=".18"/><circle cx="${600 - x}" cy="260" r="70" fill="white" opacity=".16"/>`
        : `<g fill="white" opacity=".2"><rect x="${x - 70}" y="70" width="90" height="300"/><rect x="${x + 40}" y="150" width="90" height="220"/><circle cx="${600 - x}" cy="90" r="48"/></g>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="hsl(${hue} 70% 52%)"/><stop offset="1" stop-color="hsl(${hue + 45} 65% 24%)"/></linearGradient></defs><rect width="640" height="360" fill="url(#g)"/>${motif}</svg>`;
  return new Response(svg, {
    headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400' },
  });
}
