import { useCallback, useEffect, useState } from 'react';
import { logger } from '../../../lib/logger';
import { getDefaultUnitSystem, type UnitSystem } from '../../../lib/units';
import type { WaterRepository } from '../../entries';

type UnitSetting = {
  /** The chosen unit system, or the device default until one is chosen. */
  unitSystem: UnitSystem;
  /** Resolves to false when the choice could not be saved. */
  setUnitSystem: (system: UnitSystem) => Promise<boolean>;
  /** Reads the setting again (after all data is deleted, it falls back to the device default). */
  reload: () => void;
};

/** The units setting. It is stored with the other settings and read by every screen that shows amounts. */
export function useUnitSetting(repository: WaterRepository): UnitSetting {
  const [unitSystem, setUnitSystemState] = useState<UnitSystem>(() => getDefaultUnitSystem());
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let isCancelled = false;
    repository.getUnitSystem().then(
      saved => {
        if (!isCancelled) {
          setUnitSystemState(saved ?? getDefaultUnitSystem());
        }
      },
      () => logger.error('Failed to load the unit setting'),
    );
    return () => {
      isCancelled = true;
    };
  }, [repository, reloadCount]);

  const setUnitSystem = useCallback(
    async (system: UnitSystem): Promise<boolean> => {
      try {
        await repository.setUnitSystem(system);
      } catch {
        logger.error('Failed to save the unit setting');
        return false;
      }
      setUnitSystemState(system);
      return true;
    },
    [repository],
  );

  const reload = useCallback((): void => setReloadCount(count => count + 1), []);

  return { unitSystem, setUnitSystem, reload };
}
