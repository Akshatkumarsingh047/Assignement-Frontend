import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { clearLive, receivePost } from '@/store/slices/feedSlice';

/** Subscribes to the Server-Sent Events stream while live updates are enabled. */
export function useLiveUpdates(): void {
  const dispatch = useAppDispatch();
  const enabled = useAppSelector(
    (s) => s.ui.hydrated && s.preferences.liveUpdates && s.preferences.sources.includes('social'),
  );
  const categories = useAppSelector((s) => s.preferences.categories).join(',');

  useEffect(() => {
    if (!enabled || typeof EventSource === 'undefined') return;
    const stream = new EventSource(`/api/stream?categories=${categories}`);
    stream.addEventListener('post', (event) => {
      try {
        dispatch(receivePost(JSON.parse((event as MessageEvent<string>).data)));
      } catch {
        // Ignore a malformed event; the stream stays open.
      }
    });
    return () => {
      stream.close();
      dispatch(clearLive());
    };
  }, [enabled, categories, dispatch]);
}
