import ReactTestRenderer, { act } from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { UNDO_WINDOW_MS } from '../features/entries/constants';
import { HomeScreen } from './HomeScreen';

const SAFE_AREA_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

function mount(): ReactTestRenderer.ReactTestRenderer {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  act(() => {
    renderer = ReactTestRenderer.create(
      <SafeAreaProvider initialMetrics={SAFE_AREA_METRICS}>
        <HomeScreen />
      </SafeAreaProvider>,
    );
  });
  return renderer;
}

function textOf(renderer: ReactTestRenderer.ReactTestRenderer): string {
  return JSON.stringify(renderer.toJSON());
}

function press(
  renderer: ReactTestRenderer.ReactTestRenderer,
  accessibilityLabel: string,
): void {
  const target = renderer.root.findByProps({ accessibilityLabel });
  act(() => target.props.onPress());
}

describe('HomeScreen water quick-add', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('shows the empty state before anything is logged', () => {
    const renderer = mount();
    expect(textOf(renderer)).toContain('No water logged yet');
    expect(textOf(renderer)).toContain('0 of 2,000 ml');
  });

  it('adds the tapped amount to today\'s total', () => {
    const renderer = mount();
    press(renderer, 'Add 250 millilitres of water');
    press(renderer, 'Add 500 millilitres of water');
    expect(textOf(renderer)).toContain('750 of 2,000 ml');
    expect(textOf(renderer)).not.toContain('No water logged yet');
  });

  it('undo removes the last entry', () => {
    const renderer = mount();
    press(renderer, 'Add 250 millilitres of water');
    press(renderer, 'Undo last water entry');
    expect(textOf(renderer)).toContain('0 of 2,000 ml');
  });

  it('hides the undo option after the undo window', () => {
    const renderer = mount();
    press(renderer, 'Add 250 millilitres of water');
    act(() => {
      jest.advanceTimersByTime(UNDO_WINDOW_MS);
    });
    expect(textOf(renderer)).not.toContain('Undo');
    expect(textOf(renderer)).toContain('250 of 2,000 ml');
  });

  it('shows the real total even when the goal is exceeded', () => {
    const renderer = mount();
    for (let tap = 0; tap < 5; tap += 1) {
      press(renderer, 'Add 500 millilitres of water');
    }
    expect(textOf(renderer)).toContain('2,500 of 2,000 ml');
  });
});
