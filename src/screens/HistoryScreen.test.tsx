import ReactTestRenderer, { act } from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { WaterRepositoryProvider } from '../features/entries';
import { createWaterEntry } from '../features/entries/services/waterService';
import {
  createInMemoryWaterRepository,
  type InMemoryWaterRepository,
} from '../features/entries/testing/inMemoryWaterRepository';
import { HistoryScreen } from './HistoryScreen';

jest.mock('../lib/logger');
// The first render in a cold, busy test run can take longer than the 5 s default.
jest.setTimeout(20000);

const SAFE_AREA_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

/** Today is 2026-06-02 (noon). A week back is 2026-05-27; a month back is 2026-05-04. */
const NOW = new Date(2026, 5, 2, 12, 0, 0);

function seededRepository(): InMemoryWaterRepository {
  return createInMemoryWaterRepository({
    entries: [
      createWaterEntry(1500, new Date(2026, 4, 31, 9)),
      createWaterEntry(500, new Date(2026, 4, 31, 15)),
      createWaterEntry(750, new Date(2026, 5, 2, 8)),
      createWaterEntry(1000, new Date(2026, 4, 10, 10)),
      createWaterEntry(900, new Date(2026, 3, 20, 10)),
    ],
  });
}

const mounted: ReactTestRenderer.ReactTestRenderer[] = [];

function tree(repository: InMemoryWaterRepository, isActive: boolean): React.JSX.Element {
  return (
    <SafeAreaProvider initialMetrics={SAFE_AREA_METRICS}>
      <WaterRepositoryProvider value={repository}>
        <HistoryScreen isActive={isActive} />
      </WaterRepositoryProvider>
    </SafeAreaProvider>
  );
}

async function mount(
  repository: InMemoryWaterRepository,
  isActive = true,
): Promise<ReactTestRenderer.ReactTestRenderer> {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    renderer = ReactTestRenderer.create(tree(repository, isActive));
  });
  mounted.push(renderer);
  return renderer;
}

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

function chartLabel(renderer: ReactTestRenderer.ReactTestRenderer): string {
  return renderer.root.findByProps({ accessibilityRole: 'image' }).props.accessibilityLabel;
}

/** Labels of the day rows: accessible, no role, "Day: amount". */
function dayRowLabels(renderer: ReactTestRenderer.ReactTestRenderer): string[] {
  return renderer.root
    .findAll(
      node =>
        node.props.accessible === true &&
        node.props.accessibilityRole === undefined &&
        typeof node.props.accessibilityLabel === 'string' &&
        node.props.accessibilityLabel.includes(': '),
      { deep: false },
    )
    .map(node => node.props.accessibilityLabel as string);
}

async function choosePeriod(
  renderer: ReactTestRenderer.ReactTestRenderer,
  label: string,
): Promise<void> {
  const option = renderer.root.findByProps({ accessibilityLabel: label });
  await act(async () => option.props.onPress());
}

describe('HistoryScreen', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(NOW);
  });

  afterEach(async () => {
    await act(async () => {
      mounted.splice(0).forEach(renderer => renderer.unmount());
    });
    jest.useRealTimers();
  });

  it('shows the last 7 days with today first, a total for each day and "No entries" for empty ones', async () => {
    const renderer = await mount(seededRepository());
    const rows = dayRowLabels(renderer);

    expect(rows).toHaveLength(7);
    expect(rows[0]).toBe('Today: 750 ml');
    expect(rows[2]).toContain('2,000 ml');
    expect(rows[1]).toContain('No entries');
    expect(textOf(renderer)).not.toContain('1,000 ml');
  });

  it('describes the chart in words for screen readers', async () => {
    const renderer = await mount(seededRepository());

    expect(chartLabel(renderer)).toContain('Water for the last 7 days.');
    expect(chartLabel(renderer)).toContain('Average 395 ml per day.');
    expect(chartLabel(renderer)).toContain('2,000 ml');
  });

  it('switches to 30 days and includes older days, but not days beyond the window', async () => {
    const renderer = await mount(seededRepository());
    await choosePeriod(renderer, 'Last 30 days');

    expect(dayRowLabels(renderer)).toHaveLength(30);
    expect(textOf(renderer)).toContain('1,000 ml');
    expect(textOf(renderer)).not.toContain('900 ml');
    expect(chartLabel(renderer)).toContain('Water for the last 30 days.');
  });

  it('marks the chosen period as selected', async () => {
    const renderer = await mount(seededRepository());
    await choosePeriod(renderer, 'Last 30 days');

    const week = renderer.root.findByProps({ accessibilityLabel: 'Last 7 days' });
    const month = renderer.root.findByProps({ accessibilityLabel: 'Last 30 days' });
    expect(week.props.accessibilityState).toEqual({ selected: false });
    expect(month.props.accessibilityState).toEqual({ selected: true });
  });

  it('shows amounts in fluid ounces when that is the chosen unit', async () => {
    const repository = createInMemoryWaterRepository({
      entries: [createWaterEntry(250, new Date(2026, 5, 2, 8))],
      unitSystem: 'imperial',
    });
    const renderer = await mount(repository);

    expect(dayRowLabels(renderer)[0]).toBe('Today: 8.5 fl oz');
  });

  it('says so when nothing was logged in the period', async () => {
    const renderer = await mount(createInMemoryWaterRepository());

    expect(textOf(renderer)).toContain('No water logged in this period yet.');
    expect(chartLabel(renderer)).toContain('Nothing logged.');
    expect(dayRowLabels(renderer)).toHaveLength(7);
  });

  it('does not load while its tab is hidden, and loads when it is shown', async () => {
    const repository = seededRepository();
    const renderer = await mount(repository, false);
    expect(textOf(renderer)).toContain('Getting things ready');

    await act(async () => renderer.update(tree(repository, true)));
    expect(dayRowLabels(renderer)[0]).toBe('Today: 750 ml');
  });

  it('shows what was logged elsewhere when the tab is shown again', async () => {
    const repository = seededRepository();
    const renderer = await mount(repository, true);
    await act(async () => renderer.update(tree(repository, false)));
    await repository.addEntry(createWaterEntry(250, new Date(2026, 5, 2, 11)));
    await act(async () => renderer.update(tree(repository, true)));

    expect(dayRowLabels(renderer)[0]).toBe('Today: 1,000 ml');
  });

  it('shows an error with a retry when loading fails, then recovers', async () => {
    const repository = seededRepository();
    repository.failReads = true;
    const renderer = await mount(repository);
    expect(textOf(renderer)).toContain('We could not load your data');

    repository.failReads = false;
    const retry = renderer.root.findByProps({ accessibilityLabel: 'Try again' });
    await act(async () => retry.props.onPress());
    expect(dayRowLabels(renderer)[0]).toBe('Today: 750 ml');
  });

  it('moves to the new day after midnight', async () => {
    jest.setSystemTime(new Date(2026, 5, 2, 23, 59, 50));
    const renderer = await mount(seededRepository());
    expect(dayRowLabels(renderer)[0]).toBe('Today: 750 ml');

    await act(async () => {
      jest.advanceTimersByTime(10_000);
    });
    expect(dayRowLabels(renderer)[0]).toBe('Today: No entries');
    expect(dayRowLabels(renderer)[1]).toContain('750 ml');
  });
});
