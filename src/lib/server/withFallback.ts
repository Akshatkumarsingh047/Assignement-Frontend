import type { ContentPage, ContentType } from '@/types/content';
import type { ContentQuery } from './params';
import { samplePage } from './sampleProvider';

/**
 * Uses the live provider when a key is configured, and otherwise (or on failure) the sample
 * data. Failures are flagged so the UI can tell the user what they are looking at.
 */
export async function withFallback(
  type: ContentType,
  query: ContentQuery,
  apiKey: string | undefined,
  live: (query: ContentQuery, apiKey: string) => Promise<ContentPage>,
): Promise<ContentPage> {
  if (!apiKey) return samplePage(type, query);
  try {
    return await live(query, apiKey);
  } catch (error) {
    // Log the message only: the error object could carry the request URL and key.
    console.error(`[${type}] live provider failed:`, error instanceof Error ? error.message : 'unknown');
    return { ...samplePage(type, query), degraded: true };
  }
}
