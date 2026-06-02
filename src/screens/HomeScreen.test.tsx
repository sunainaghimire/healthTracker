import ReactTestRenderer, { act } from 'react-test-renderer';
import { Alert, Modal } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { UNDO_WINDOW_MS } from '../features/entries/constants';
import { createWaterEntry } from '../features/entries/services/waterService';
import {
  createInMemoryWaterRepository,
  type InMemoryWaterRepository,
} from '../features/entries/testing/inMemoryWaterRepository';
import { WaterRepositoryProvider } from '../features/entries';
import { HomeScreen } from './HomeScreen';

jest.mock('../lib/logger');
// The first render in a cold, busy test run can take longer than the 5 s default.
jest.setTimeout(20000);

const SAFE_AREA_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

async function mount(
  repository: InMemoryWaterRepository = createInMemoryWaterRepository(),
): Promise<ReactTestRenderer.ReactTestRenderer> {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    renderer = ReactTestRenderer.create(
      <SafeAreaProvider initialMetrics={SAFE_AREA_METRICS}>
        <WaterRepositoryProvider value={repository}>
          <HomeScreen />
        </WaterRepositoryProvider>
      </SafeAreaProvider>,
    );
  });
  return renderer;
}

type RenderedNode = ReactTestRenderer.ReactTestRendererNode;

/** All visible text on screen. Reads children only, because list props contain circular elements. */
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

async function press(
  renderer: ReactTestRenderer.ReactTestRenderer,
  accessibilityLabel: string,
): Promise<void> {
  const target = renderer.root.findByProps({ accessibilityLabel });
  await act(async () => {
    await target.props.onPress();
  });
}

describe('HomeScreen water quick-add', () => {
  let alertSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.useFakeTimers();
    alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.useRealTimers();
    alertSpy.mockRestore();
  });

  it('shows the empty state before anything is logged', async () => {
    const renderer = await mount();
    expect(textOf(renderer)).toContain('No water logged yet');
    expect(textOf(renderer)).toContain('0 of 2,000 ml');
  });

  it('adds the tapped amount to today\'s total and saves it', async () => {
    const repository = createInMemoryWaterRepository();
    const renderer = await mount(repository);
    await press(renderer, 'Add 250 millilitres of water');
    await press(renderer, 'Add 500 millilitres of water');

    expect(textOf(renderer)).toContain('750 of 2,000 ml');
    expect(textOf(renderer)).not.toContain('No water logged yet');
    expect(repository.entries.map(entry => entry.value)).toEqual([250, 500]);
  });

  it('shows entries and the goal that were saved earlier', async () => {
    const repository = createInMemoryWaterRepository({
      entries: [createWaterEntry(750, new Date())],
      goalMl: 3000,
    });
    const renderer = await mount(repository);

    expect(textOf(renderer)).toContain('750 of 3,000 ml');
  });

  it('undo removes the last entry from the total and from storage', async () => {
    const repository = createInMemoryWaterRepository();
    const renderer = await mount(repository);
    await press(renderer, 'Add 250 millilitres of water');
    await press(renderer, 'Undo last water entry');

    expect(textOf(renderer)).toContain('0 of 2,000 ml');
    expect(repository.entries).toHaveLength(0);
  });

  it('hides the undo option after the undo window', async () => {
    const renderer = await mount();
    await press(renderer, 'Add 250 millilitres of water');
    await act(async () => {
      jest.advanceTimersByTime(UNDO_WINDOW_MS);
    });

    expect(textOf(renderer)).not.toContain('Undo');
    expect(textOf(renderer)).toContain('250 of 2,000 ml');
  });

  it('shows the real total even when the goal is exceeded', async () => {
    const renderer = await mount();
    for (let tap = 0; tap < 5; tap += 1) {
      await press(renderer, 'Add 500 millilitres of water');
    }
    expect(textOf(renderer)).toContain('2,500 of 2,000 ml');
  });

  it('tells the user when saving fails and does not change the total', async () => {
    const repository = createInMemoryWaterRepository();
    const renderer = await mount(repository);
    repository.failWrites = true;
    await press(renderer, 'Add 250 millilitres of water');

    expect(alertSpy).toHaveBeenCalledWith('Could not save', 'That did not save. Please try again.');
    expect(textOf(renderer)).toContain('0 of 2,000 ml');
  });

  describe('custom amount', () => {
    async function typeAndSave(
      renderer: ReactTestRenderer.ReactTestRenderer,
      text: string,
    ): Promise<void> {
      await press(renderer, 'Add a custom amount of water');
      const input = renderer.root.findByProps({ accessibilityLabel: 'Amount in millilitres' });
      await act(async () => input.props.onChangeText(text));
      await press(renderer, 'Save');
    }

    it('adds the typed amount and closes the dialog', async () => {
      const repository = createInMemoryWaterRepository();
      const renderer = await mount(repository);
      await typeAndSave(renderer, '330');

      expect(textOf(renderer)).toContain('330 of 2,000 ml');
      expect(repository.entries.map(entry => entry.value)).toEqual([330]);
      expect(renderer.root.findByType(Modal).props.visible).toBe(false);
    });

    it.each(['abc', '0', '5001'])('keeps the dialog open and explains when %p is entered', async text => {
      const repository = createInMemoryWaterRepository();
      const renderer = await mount(repository);
      await typeAndSave(renderer, text);

      expect(textOf(renderer)).toContain('Please enter an amount between 1 and 5,000 ml.');
      expect(renderer.root.findByType(Modal).props.visible).toBe(true);
      expect(repository.entries).toHaveLength(0);
    });

    it('cancel closes the dialog without saving', async () => {
      const repository = createInMemoryWaterRepository();
      const renderer = await mount(repository);
      await press(renderer, 'Add a custom amount of water');
      await press(renderer, 'Cancel');

      expect(renderer.root.findByType(Modal).props.visible).toBe(false);
      expect(repository.entries).toHaveLength(0);
    });
  });

  describe('editing entries', () => {
    function todayAt(hour: number): Date {
      const date = new Date();
      date.setHours(hour, 0, 0, 0);
      return date;
    }

    function seededRepository(): InMemoryWaterRepository {
      return createInMemoryWaterRepository({
        entries: [createWaterEntry(250, todayAt(8)), createWaterEntry(500, todayAt(9))],
      });
    }

    function editRowLabels(renderer: ReactTestRenderer.ReactTestRenderer): string[] {
      return renderer.root
        .findAll(
          node =>
            typeof node.props.accessibilityLabel === 'string' &&
            /^Edit .* entry from /.test(node.props.accessibilityLabel) &&
            typeof node.props.onPress === 'function',
        )
        .map(node => node.props.accessibilityLabel as string);
    }

    async function openEdit(
      renderer: ReactTestRenderer.ReactTestRenderer,
      amountText: string,
    ): Promise<void> {
      const row = renderer.root.find(
        node =>
          typeof node.props.accessibilityLabel === 'string' &&
          node.props.accessibilityLabel.startsWith(`Edit ${amountText} entry`) &&
          typeof node.props.onPress === 'function',
      );
      await act(async () => row.props.onPress());
    }

    async function typeAmount(
      renderer: ReactTestRenderer.ReactTestRenderer,
      text: string,
    ): Promise<void> {
      const input = renderer.root.findByProps({ accessibilityLabel: 'Amount in millilitres' });
      await act(async () => input.props.onChangeText(text));
    }

    it('lists today\'s entries, newest first', async () => {
      const renderer = await mount(seededRepository());

      expect(textOf(renderer)).toContain("Today's entries");
      const labels = editRowLabels(renderer);
      expect(labels).toHaveLength(2);
      expect(labels[0]).toContain('500 ml');
      expect(labels[1]).toContain('250 ml');
    });

    it('changes the amount of an entry and saves it', async () => {
      const repository = seededRepository();
      const renderer = await mount(repository);
      await openEdit(renderer, '250 ml');
      expect(renderer.root.findByProps({ accessibilityLabel: 'Amount in millilitres' }).props.value).toBe('250');

      await typeAmount(renderer, '300');
      await press(renderer, 'Save');

      expect(textOf(renderer)).toContain('800 of 2,000 ml');
      expect(repository.entries.map(entry => entry.value).sort()).toEqual([300, 500]);
      expect(renderer.root.findByType(Modal).props.visible).toBe(false);
    });

    it('keeps the dialog open and explains when the new amount is out of range', async () => {
      const repository = seededRepository();
      const renderer = await mount(repository);
      await openEdit(renderer, '250 ml');
      await typeAmount(renderer, '9000');
      await press(renderer, 'Save');

      expect(textOf(renderer)).toContain('Please enter an amount between 1 and 5,000 ml.');
      expect(renderer.root.findByType(Modal).props.visible).toBe(true);
      expect(repository.entries.map(entry => entry.value)).toEqual([250, 500]);
    });

    it('deletes an entry from the edit dialog', async () => {
      const repository = seededRepository();
      const renderer = await mount(repository);
      await openEdit(renderer, '500 ml');
      await press(renderer, 'Delete');

      expect(textOf(renderer)).toContain('250 of 2,000 ml');
      expect(repository.entries.map(entry => entry.value)).toEqual([250]);
      expect(renderer.root.findByType(Modal).props.visible).toBe(false);
    });

    it('tells the user when an entry could not be deleted and keeps it', async () => {
      const repository = seededRepository();
      const renderer = await mount(repository);
      await openEdit(renderer, '500 ml');
      repository.failWrites = true;
      await press(renderer, 'Delete');

      expect(alertSpy).toHaveBeenCalledWith('Could not save', 'That did not save. Please try again.');
      expect(textOf(renderer)).toContain('750 of 2,000 ml');
      expect(renderer.root.findByType(Modal).props.visible).toBe(true);
    });

    it('does not show a delete button when adding a custom amount', async () => {
      const renderer = await mount(seededRepository());
      await press(renderer, 'Add a custom amount of water');

      expect(renderer.root.findAllByProps({ accessibilityLabel: 'Delete' })).toHaveLength(0);
    });
  });

  describe('daily goal', () => {
    async function typeGoalAndSave(
      renderer: ReactTestRenderer.ReactTestRenderer,
      text: string,
    ): Promise<void> {
      await press(renderer, 'Edit daily water goal');
      const input = renderer.root.findByProps({ accessibilityLabel: 'Daily goal in millilitres' });
      await act(async () => input.props.onChangeText(text));
      await press(renderer, 'Save');
    }

    it('starts the dialog with the current goal', async () => {
      const renderer = await mount();
      await press(renderer, 'Edit daily water goal');

      const input = renderer.root.findByProps({ accessibilityLabel: 'Daily goal in millilitres' });
      expect(input.props.value).toBe('2000');
    });

    it('changes the goal, shows it right away and saves it', async () => {
      const repository = createInMemoryWaterRepository();
      const renderer = await mount(repository);
      await typeGoalAndSave(renderer, '3000');

      expect(textOf(renderer)).toContain('0 of 3,000 ml');
      expect(await repository.getGoalMl()).toBe(3000);
      expect(renderer.root.findByType(Modal).props.visible).toBe(false);
    });

    it.each(['abc', '100', '10001'])('rejects the goal %p and keeps the old one', async text => {
      const repository = createInMemoryWaterRepository();
      const renderer = await mount(repository);
      await typeGoalAndSave(renderer, text);

      expect(textOf(renderer)).toContain('Please enter a goal between 250 and 10,000 ml.');
      expect(textOf(renderer)).toContain('0 of 2,000 ml');
      expect(await repository.getGoalMl()).toBeNull();
    });

    it('keeps the old goal when saving fails', async () => {
      const repository = createInMemoryWaterRepository();
      const renderer = await mount(repository);
      repository.failWrites = true;
      await typeGoalAndSave(renderer, '3000');

      expect(textOf(renderer)).toContain('That did not save. Please try again.');
      expect(textOf(renderer)).toContain('0 of 2,000 ml');
    });
  });

  it('shows an error with a retry when loading fails, then recovers', async () => {
    const repository = createInMemoryWaterRepository({
      entries: [createWaterEntry(500, new Date())],
    });
    repository.failReads = true;
    const renderer = await mount(repository);
    expect(textOf(renderer)).toContain('We could not load your data');

    repository.failReads = false;
    await press(renderer, 'Try again');
    expect(textOf(renderer)).toContain('500 of 2,000 ml');
  });
});
