import { useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';

/**
 * Starts the 4-second live IIoT telemetry simulation loop and syncs document theme attribute.
 */
export function useLiveData(): void {
  const isLive = useAppStore((s) => s.isLive);
  const tickLiveData = useAppStore((s) => s.tickLiveData);
  const theme = useAppStore((s) => s.theme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (!isLive) return;
    const timer = window.setInterval(() => {
      tickLiveData();
    }, 4000);
    return () => window.clearInterval(timer);
  }, [isLive, tickLiveData]);
}
