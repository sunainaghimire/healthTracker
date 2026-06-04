import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { msUntilNextLocalMidnight, toLocalDateString } from '../../../lib/date';

/**
 * Today's local date as `YYYY-MM-DD`. It changes when the clock passes midnight
 * while the app is open, and when the app returns to the foreground.
 */
export function useCurrentLocalDate(): string {
  const [localDate, setLocalDate] = useState(() => toLocalDateString(new Date()));

  useEffect(() => {
    const refresh = (): void => setLocalDate(toLocalDateString(new Date()));
    let timer: ReturnType<typeof setTimeout>;
    const scheduleNextMidnight = (): void => {
      timer = setTimeout(() => {
        refresh();
        scheduleNextMidnight();
      }, msUntilNextLocalMidnight(new Date()));
    };
    scheduleNextMidnight();

    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        refresh();
      }
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, []);

  return localDate;
}
