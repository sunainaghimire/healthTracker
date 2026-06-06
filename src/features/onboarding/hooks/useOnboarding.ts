import { useCallback, useState } from 'react';

type Onboarding = {
  /** Zero-based position of the screen being shown. */
  index: number;
  isFirst: boolean;
  isLast: boolean;
  next: () => void;
  back: () => void;
};

/** Which walkthrough screen is showing. The position is not saved: an interrupted walkthrough starts over. */
export function useOnboarding(stepCount: number): Onboarding {
  const [index, setIndex] = useState(0);
  const lastIndex = stepCount - 1;

  const next = useCallback(
    (): void => setIndex(current => Math.min(current + 1, lastIndex)),
    [lastIndex],
  );
  const back = useCallback((): void => setIndex(current => Math.max(current - 1, 0)), []);

  return { index, isFirst: index === 0, isLast: index === lastIndex, next, back };
}
