import ReactTestRenderer, { act } from 'react-test-renderer';
import { Alert } from 'react-native';
import { WATER_REMINDER_INTERVAL_MS } from '../constants';
import { useWaterReminder } from './useWaterReminder';

type Props = {
  isEnabled: boolean;
  unitSystem?: 'metric' | 'imperial';
  onLogWater: (amountMl: number) => void;
};

function Harness({ unitSystem = 'metric', ...props }: Props): null {
  useWaterReminder({ unitSystem, ...props });
  return null;
}

function mount(props: Props): ReactTestRenderer.ReactTestRenderer {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  act(() => {
    renderer = ReactTestRenderer.create(<Harness {...props} />);
  });
  return renderer;
}

describe('useWaterReminder', () => {
  let alertSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.useFakeTimers();
    alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.useRealTimers();
    alertSpy.mockRestore();
  });

  it('shows no alert when disabled', () => {
    mount({ isEnabled: false, onLogWater: jest.fn() });
    act(() => {
      jest.advanceTimersByTime(WATER_REMINDER_INTERVAL_MS * 3);
    });
    expect(alertSpy).not.toHaveBeenCalled();
  });

  it('shows an alert after each interval when enabled', () => {
    mount({ isEnabled: true, onLogWater: jest.fn() });
    act(() => {
      jest.advanceTimersByTime(WATER_REMINDER_INTERVAL_MS);
    });
    expect(alertSpy).toHaveBeenCalledTimes(1);
    expect(alertSpy.mock.calls[0][0]).toBe('Time for a glass of water?');
  });

  it('does not stack a second alert while one is open', () => {
    mount({ isEnabled: true, onLogWater: jest.fn() });
    act(() => {
      jest.advanceTimersByTime(WATER_REMINDER_INTERVAL_MS * 2);
    });
    expect(alertSpy).toHaveBeenCalledTimes(1);
  });

  it('allows the next alert once the previous one is dismissed', () => {
    mount({ isEnabled: true, onLogWater: jest.fn() });
    act(() => {
      jest.advanceTimersByTime(WATER_REMINDER_INTERVAL_MS);
    });
    const [dismiss] = alertSpy.mock.calls[0][2];
    act(() => dismiss.onPress());
    act(() => {
      jest.advanceTimersByTime(WATER_REMINDER_INTERVAL_MS);
    });
    expect(alertSpy).toHaveBeenCalledTimes(2);
  });

  it('logs water when the primary action is chosen', () => {
    const onLogWater = jest.fn();
    mount({ isEnabled: true, onLogWater });
    act(() => {
      jest.advanceTimersByTime(WATER_REMINDER_INTERVAL_MS);
    });
    const [, logAction] = alertSpy.mock.calls[0][2];
    act(() => logAction.onPress());
    expect(onLogWater).toHaveBeenCalledWith(250);
  });

  it.each([
    ['metric', 'Log 250 ml'],
    ['imperial', 'Log 8.5 fl oz'],
  ] as const)('labels the log action in %s units', (unitSystem, expectedLabel) => {
    mount({ isEnabled: true, unitSystem, onLogWater: jest.fn() });
    act(() => {
      jest.advanceTimersByTime(WATER_REMINDER_INTERVAL_MS);
    });
    const [, logAction] = alertSpy.mock.calls[0][2];
    expect(logAction.text).toBe(expectedLabel);
  });

  it('stops reminding once disabled', () => {
    const renderer = mount({ isEnabled: true, onLogWater: jest.fn() });
    act(() => {
      renderer.update(<Harness isEnabled={false} onLogWater={jest.fn()} />);
    });
    act(() => {
      jest.advanceTimersByTime(WATER_REMINDER_INTERVAL_MS);
    });
    expect(alertSpy).not.toHaveBeenCalled();
  });
});
