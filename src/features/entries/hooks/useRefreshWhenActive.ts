import { useEffect, useRef } from 'react';

/**
 * Calls `refresh` each time `isActive` turns true again (for example when a tab is shown),
 * so data changed elsewhere is picked up. It does nothing on the first render.
 */
export function useRefreshWhenActive(isActive: boolean, refresh: () => void): void {
  const wasActive = useRef(isActive);

  useEffect(() => {
    if (isActive && !wasActive.current) {
      refresh();
    }
    wasActive.current = isActive;
  }, [isActive, refresh]);
}
