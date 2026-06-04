import ReactTestRenderer, { act } from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { WaterRepositoryProvider } from '../features/entries';
import { StepsRepositoryProvider } from '../features/steps';
import { createInMemoryStepsRepository } from '../features/steps/testing/inMemoryStepsRepository';
import { createInMemoryWaterRepository } from '../features/entries/testing/inMemoryWaterRepository';
import { AppTabs } from './AppTabs';

jest.mock('../lib/logger');
// The first render in a cold, busy test run can take longer than the 5 s default.
jest.setTimeout(30000);

const SAFE_AREA_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

type RenderedNode = ReactTestRenderer.ReactTestRendererNode;

function textOf(renderer: ReactTestRenderer.ReactTestRenderer): string {
  const parts: string[] = [];
  const visit = (node: RenderedNode | RenderedNode[] | null): void => {
    if (node === null) {
      return;
    }
    if (Array.isArray(node)) {
      node.forEach(visit);
    } else if (typeof node === 'string') {
      parts.push(node);
    } else {
      node.children?.forEach(visit);
    }
  };
  visit(renderer.toJSON());
  return parts.join(' ');
}

describe('AppTabs', () => {
  let renderer: ReactTestRenderer.ReactTestRenderer;

  beforeEach(async () => {
    jest.useFakeTimers();
    await act(async () => {
      renderer = ReactTestRenderer.create(
        <SafeAreaProvider initialMetrics={SAFE_AREA_METRICS}>
          <WaterRepositoryProvider value={createInMemoryWaterRepository()}>
            <StepsRepositoryProvider value={createInMemoryStepsRepository()}>
              <AppTabs />
            </StepsRepositoryProvider>
          </WaterRepositoryProvider>
        </SafeAreaProvider>,
      );
    });
  });

  afterEach(async () => {
    await act(async () => renderer.unmount());
    jest.useRealTimers();
  });

  async function pressByLabel(label: string): Promise<void> {
    const target = renderer.root.find(
      node => node.props.accessibilityLabel === label && typeof node.props.onPress === 'function',
    );
    await act(async () => target.props.onPress());
  }

  it('offers Home and History tabs, starting on Home', () => {
    expect(textOf(renderer)).toContain('Today');
    expect(textOf(renderer)).toContain('Home');
    expect(textOf(renderer)).toContain('History');
  });

  it('shows water logged on Home when the History tab is opened', async () => {
    await pressByLabel('Add 250 millilitres of water');
    await pressByLabel('Add 500 millilitres of water');

    const historyTab = renderer.root.find(
      node =>
        typeof node.props.accessibilityLabel === 'string' &&
        node.props.accessibilityLabel.startsWith('History') &&
        typeof node.props.onPress === 'function',
    );
    await act(async () => historyTab.props.onPress());

    expect(textOf(renderer)).toContain('Last 7 days');
    expect(textOf(renderer)).toContain('750 ml');
  });
});
