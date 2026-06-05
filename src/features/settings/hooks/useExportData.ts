import { useCallback, useState } from 'react';
import { Share } from 'react-native';
import { en } from '../../../i18n/en';
import { logger } from '../../../lib/logger';
import type { SettingsRepository } from '../repository';
import { buildExportData, serializeExport } from '../services/exportService';
import type { ExportFormat } from '../types';

export type ExportStatus = 'idle' | 'working' | 'error';

type ExportDataHook = {
  status: ExportStatus;
  exportData: (format: ExportFormat) => Promise<void>;
};

/**
 * Reads everything, builds the file text and opens the share sheet. Closing the sheet
 * without sharing is not an error. Nothing is written to disk and the data is never logged.
 */
export function useExportData(repository: SettingsRepository): ExportDataHook {
  const [status, setStatus] = useState<ExportStatus>('idle');

  const exportData = useCallback(
    async (format: ExportFormat): Promise<void> => {
      setStatus('working');
      try {
        const snapshot = await repository.exportAll();
        const content = serializeExport(buildExportData(snapshot, new Date()), format);
        await Share.share({ title: en.settings.exportShareTitle, message: content });
        setStatus('idle');
      } catch {
        logger.error('Failed to export data');
        setStatus('error');
      }
    },
    [repository],
  );

  return { status, exportData };
}
