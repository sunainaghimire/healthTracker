import ReactTestRenderer, { act } from 'react-test-renderer';
import { Text } from 'react-native';
import { createInMemoryWaterRepository } from '../features/entries/testing/inMemoryWaterRepository';
import { DatabaseGate } from './DatabaseGate';

jest.mock('../lib/logger');

function textOf(renderer: ReactTestRenderer.ReactTestRenderer): string {
  return JSON.stringify(renderer.toJSON());
}

describe('DatabaseGate', () => {
  it('shows a loading state, then the app once the database is open', async () => {
    let finishOpening!: () => void;
    const repository = createInMemoryWaterRepository();
    const openRepository = (): Promise<typeof repository> =>
      new Promise(resolve => {
        finishOpening = () => resolve(repository);
      });

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      renderer = ReactTestRenderer.create(
        <DatabaseGate openRepository={openRepository}>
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
    const repository = createInMemoryWaterRepository();
    const openRepository = jest
      .fn()
      .mockRejectedValueOnce(new Error('disk full'))
      .mockResolvedValue(repository);

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      renderer = ReactTestRenderer.create(
        <DatabaseGate openRepository={openRepository}>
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
