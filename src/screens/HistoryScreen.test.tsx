import ReactTestRenderer, { act } from 'react-test-renderer';
import { BackHandler } from 'react-native';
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

/** Labels of the day rows ("Day: amount"). The chart is an image and the period options are radios. */
function dayRowLabels(renderer: ReactTestRenderer.ReactTestRenderer): string[] {
  return renderer.root
    .findAll(
      node =>
        node.props.accessible === true &&
        node.props.accessibilityRole !== 'image' &&
        typeof node.props.accessibilityLabel === 'string' &&
        node.props.accessibilityLabel.includes(': '),
      { deep: false },
    )
    .map(node => node.props.accessibilityLabel as string);
}

function dayRow(
  renderer: ReactTestRenderer.ReactTestRenderer,
  labelStart: string,
): ReactTestRenderer.ReactTestInstance {
  return renderer.root.find(
    node =>
      node.props.accessible === true &&
      typeof node.props.accessibilityLabel === 'string' &&
      node.props.accessibilityLabel.startsWith(labelStart) &&
      typeof node.props.onPress === 'function',
  );
}

async function openDay(
  renderer: ReactTestRenderer.ReactTestRenderer,
  labelStart: string,
): Promise<void> {
  const row = dayRow(renderer, labelStart);
  await act(async () => row.props.onPress());
}

async function pressLabel(
  renderer: ReactTestRenderer.ReactTestRenderer,
  accessibilityLabel: string,
): Promise<void> {
  const target = renderer.root.findByProps({ accessibilityLabel });
  await act(async () => target.props.onPress());
}

function entryRowLabels(renderer: ReactTestRenderer.ReactTestRenderer): string[] {
  return renderer.root
    .findAll(
      node =>
        typeof node.props.accessibilityLabel === 'string' &&
        /^Edit .* entry from /.test(node.props.accessibilityLabel) &&
        typeof node.props.onPress === 'function',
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

  describe('day detail', () => {
    it('opens a day with entries and lists them newest first with the day total', async () => {
      const renderer = await mount(seededRepository());
      await openDay(renderer, 'Sun, May 31');

      expect(textOf(renderer)).toContain('Total: 2,000 ml');
      const labels = entryRowLabels(renderer);
      expect(labels).toHaveLength(2);
      expect(labels[0]).toContain('500 ml');
      expect(labels[1]).toContain('1,500 ml');
    });

    it('does not open a day with nothing logged', async () => {
      const renderer = await mount(seededRepository());
      const emptyRow = dayRow(renderer, 'Mon, Jun 1');

      expect(emptyRow.props.disabled).toBe(true);
      expect(emptyRow.props.accessibilityRole).toBeUndefined();
    });

    it('goes back to the history list', async () => {
      const renderer = await mount(seededRepository());
      await openDay(renderer, 'Sun, May 31');
      await pressLabel(renderer, 'Back to history');

      expect(textOf(renderer)).toContain('Last 7 days');
      expect(dayRowLabels(renderer)).toHaveLength(7);
    });

    it('changes an entry from a past day and shows the new total back in the list', async () => {
      const repository = seededRepository();
      const renderer = await mount(repository);
      await openDay(renderer, 'Sun, May 31');
      const row = renderer.root.find(
        node =>
          typeof node.props.accessibilityLabel === 'string' &&
          node.props.accessibilityLabel.startsWith('Edit 500 ml entry') &&
          typeof node.props.onPress === 'function',
      );
      await act(async () => row.props.onPress());
      const input = renderer.root.findByProps({ accessibilityLabel: 'Amount in millilitres' });
      await act(async () => input.props.onChangeText('250'));
      await pressLabel(renderer, 'Save');
      expect(textOf(renderer)).toContain('Total: 1,750 ml');

      await pressLabel(renderer, 'Back to history');
      expect(dayRowLabels(renderer)).toContain('Sun, May 31: 1,750 ml');
      expect(repository.entries.map(entry => entry.value).sort((a, b) => a - b)).toEqual([
        250, 750, 900, 1000, 1500,
      ]);
    });

    it('deleting the last entry empties the day, which then shows "No entries"', async () => {
      const repository = createInMemoryWaterRepository({
        entries: [createWaterEntry(400, new Date(2026, 4, 31, 9))],
      });
      const renderer = await mount(repository);
      await openDay(renderer, 'Sun, May 31');
      const row = renderer.root.find(
        node =>
          typeof node.props.accessibilityLabel === 'string' &&
          node.props.accessibilityLabel.startsWith('Edit 400 ml entry') &&
          typeof node.props.onPress === 'function',
      );
      await act(async () => row.props.onPress());
      await pressLabel(renderer, 'Delete');

      expect(textOf(renderer)).toContain('No entries for this day.');
      expect(textOf(renderer)).toContain('Total: 0 ml');

      await pressLabel(renderer, 'Back to history');
      expect(dayRowLabels(renderer)).toContain('Sun, May 31: No entries');
    });

    it('shows an error with a retry when the day cannot be loaded, then recovers', async () => {
      const repository = seededRepository();
      const renderer = await mount(repository);
      repository.failReads = true;
      await openDay(renderer, 'Sun, May 31');
      expect(textOf(renderer)).toContain('We could not load your data');

      repository.failReads = false;
      await pressLabel(renderer, 'Try again');
      expect(textOf(renderer)).toContain('Total: 2,000 ml');
    });

    it('the Android hardware Back button returns to the list instead of leaving the tab', async () => {
      type BackListener = Parameters<typeof BackHandler.addEventListener>[1];
      let backHandler: BackListener | undefined;
      jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_event, handler) => {
        backHandler = handler;
        return { remove: jest.fn() };
      });
      const renderer = await mount(seededRepository());
      await openDay(renderer, 'Sun, May 31');
      expect(textOf(renderer)).toContain('Total: 2,000 ml');

      let handled: boolean | null | undefined;
      await act(async () => {
        handled = backHandler?.({} as Parameters<BackListener>[0]);
      });

      expect(handled).toBe(true);
      expect(textOf(renderer)).toContain('Last 7 days');
      jest.restoreAllMocks();
    });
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
