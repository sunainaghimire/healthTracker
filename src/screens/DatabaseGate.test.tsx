import ReactTestRenderer, { act } from 'react-test-renderer';
import { Text } from 'react-native';
import { createInMemoryWaterRepository } from '../features/entries/testing/inMemoryWaterRepository';
import { createInMemoryHealthSyncRepository } from '../features/health-sync/testing/inMemoryHealthSyncRepository';
import { createInMemoryMoodRepository } from '../features/mood/testing/inMemoryMoodRepository';
import { createInMemorySleepRepository } from '../features/sleep/testing/inMemorySleepRepository';
import { createInMemoryWeightRepository } from '../features/weight/testing/inMemoryWeightRepository';
import { createInMemorySettingsRepository } from '../features/settings/testing/inMemorySettingsRepository';
import { createInMemoryStepsRepository } from '../features/steps/testing/inMemoryStepsRepository';
import { DatabaseGate, type Repositories } from './DatabaseGate';

jest.mock('../lib/logger');

function createRepositories(): Repositories {
  return {
    water: createInMemoryWaterRepository(),
    steps: createInMemoryStepsRepository(),
    weight: createInMemoryWeightRepository(),
    sleep: createInMemorySleepRepository(),
    mood: createInMemoryMoodRepository(),
    healthSync: createInMemoryHealthSyncRepository(),
    settings: createInMemorySettingsRepository(),
  };
}

function textOf(renderer: ReactTestRenderer.ReactTestRenderer): string {
  return JSON.stringify(renderer.toJSON());
}

describe('DatabaseGate', () => {
  it('shows a loading state, then the app once the database is open', async () => {
    let finishOpening!: () => void;
    const openRepository = (): Promise<Repositories> =>
      new Promise(resolve => {
        finishOpening = () => resolve(createRepositories());
      });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      renderer = ReactTestRenderer.create(
        <DatabaseGate openRepositories={openRepository}>
          <Text>App content</Text>
        </DatabaseGate>,
      );
    });
    expect(textOf(renderer)).toContain('Getting things ready');
    expect(textOf(renderer)).not.toContain('App content');

    await act(async () => finishOpening());
    expect(textOf(renderer)).toContain('App content');
  });

  it('shows an error with a retry when the database cannot be opened, then recovers', async () => {
    const openRepository = jest
      .fn()
      .mockRejectedValueOnce(new Error('disk full'))
      .mockResolvedValue(createRepositories());

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      renderer = ReactTestRenderer.create(
        <DatabaseGate openRepositories={openRepository}>
          <Text>App content</Text>
        </DatabaseGate>,
      );
    });
    expect(textOf(renderer)).toContain('We could not load your data');

    const retry = renderer.root.findByProps({ accessibilityLabel: 'Try again' });
    await act(async () => retry.props.onPress());
    expect(textOf(renderer)).toContain('App content');
    expect(openRepository).toHaveBeenCalledTimes(2);
  });
});
