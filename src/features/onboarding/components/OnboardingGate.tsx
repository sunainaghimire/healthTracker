import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { ScreenMessage } from '../../../components/ScreenMessage';
import { en } from '../../../i18n/en';
import { logger } from '../../../lib/logger';
import { useSettingsRepository } from '../../settings';
import { OnboardingFlow } from './OnboardingFlow';

type GateState = 'loading' | 'needed' | 'done';

const RestartOnboardingContext = createContext<(() => void) | null>(null);

/** Shows the walkthrough again, for example after all data was deleted. A no-op outside the gate. */
export function useRestartOnboarding(): () => void {
  return useContext(RestartOnboardingContext) ?? noop;
}

function noop(): void {}

type Props = { children: ReactNode };

/**
 * Shows the walkthrough on first launch, then the app. If the saved flag cannot be read, the walkthrough
 * is shown (it is skippable, so nobody is blocked). The flag is saved only when the user finishes or skips.
 */
export function OnboardingGate({ children }: Props): React.JSX.Element {
  const repository = useSettingsRepository();
  const [state, setState] = useState<GateState>('loading');

  useEffect(() => {
    let isCancelled = false;
    repository.getOnboardingCompleted().then(
      isCompleted => !isCancelled && setState(isCompleted ? 'done' : 'needed'),
      () => {
        logger.error('Failed to read the onboarding flag');
        if (!isCancelled) {
          setState('needed');
        }
      },
    );
    return () => {
      isCancelled = true;
    };
  }, [repository]);

  const finish = useCallback(async (): Promise<void> => {
    setState('done');
    try {
      await repository.setOnboardingCompleted();
    } catch {
      logger.error('Failed to save the onboarding flag');
    }
  }, [repository]);

  const restart = useCallback((): void => setState('needed'), []);

  if (state === 'loading') {
    return <ScreenMessage isBusy title={en.status.loading} />;
  }
  if (state === 'needed') {
    return <OnboardingFlow onFinish={finish} />;
  }
  return (
    <RestartOnboardingContext.Provider value={restart}>
      {children}
    </RestartOnboardingContext.Provider>
  );
}
