import ReactTestRenderer, { act } from 'react-test-renderer';
import { AppState, type AppStateStatus } from 'react-native';
import { useCurrentLocalDate } from './useCurrentLocalDate';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function Harness({ onDate }: { onDate: (date: string) => void }): null {
  onDate(useCurrentLocalDate());
  return null;
}

describe('useCurrentLocalDate', () => {
  let seenDates: string[];
  let removeSubscription: jest.Mock;
  let appStateHandler: (state: AppStateStatus) => void;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 5, 2, 23, 59, 50));
    seenDates = [];
    removeSubscription = jest.fn();
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, handler) => {
      appStateHandler = handler;
      return { remove: removeSubscription };
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  function mount(): ReactTestRenderer.ReactTestRenderer {
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    act(() => {
      renderer = ReactTestRenderer.create(<Harness onDate={date => seenDates.push(date)} />);
    });
    return renderer;
  }

  const latest = (): string => seenDates[seenDates.length - 1];

  it('starts with today', () => {
    mount();
    expect(latest()).toBe('2026-06-02');
  });

  it('moves to the next day when the clock passes midnight', () => {
    mount();
    act(() => {
      jest.advanceTimersByTime(9_999);
    });
    expect(latest()).toBe('2026-06-02');
    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(latest()).toBe('2026-06-03');
  });

  it('keeps rolling over on later nights', () => {
    mount();
    act(() => {
      jest.advanceTimersByTime(10_000 + MS_PER_DAY);
    });
    expect(latest()).toBe('2026-06-04');
  });

  it('refreshes when the app returns to the foreground after the date changed', () => {
    mount();
    jest.setSystemTime(new Date(2026, 5, 5, 8, 0, 0));
    act(() => appStateHandler('background'));
    expect(latest()).toBe('2026-06-02');
    act(() => appStateHandler('active'));
    expect(latest()).toBe('2026-06-05');
  });

  it('stops listening and ticking when unmounted', () => {
    const renderer = mount();
    act(() => renderer.unmount());

    expect(removeSubscription).toHaveBeenCalledTimes(1);
    const seenBefore = seenDates.length;
    act(() => {
      jest.advanceTimersByTime(MS_PER_DAY);
    });
    expect(seenDates).toHaveLength(seenBefore);
  });
});
