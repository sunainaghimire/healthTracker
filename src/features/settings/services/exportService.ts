import type { DataSnapshot, ExportData, ExportEntry, ExportFormat } from '../types';

/** Bump whenever the exported shape changes, so a future import can tell versions apart. */
export const EXPORT_SCHEMA_VERSION = 1;

const CSV_COLUMNS: readonly (keyof ExportEntry)[] = [
  'id',
  'type',
  'value',
  'note',
  'recordedAt',
  'localDate',
  'timezone',
  'source',
  'externalId',
  'createdAt',
  'updatedAt',
];

export function buildExportData(snapshot: DataSnapshot, now: Date): ExportData {
  return {
    schemaVersion: EXPORT_SCHEMA_VERSION,
    exportedAt: now.toISOString(),
    entries: snapshot.entries,
    goals: snapshot.goals,
    settings: snapshot.settings,
  };
}

export function toJson(data: ExportData): string {
  return JSON.stringify(data, null, 2);
}

/** Quotes a CSV field when it holds a comma, quote or line break; quotes inside are doubled. */
export function escapeCsvField(value: string | number | null): string {
  if (value === null) {
    return '';
  }
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Entries only, one row each (goals and settings are in the JSON export). */
export function toCsv(data: ExportData): string {
  const header = CSV_COLUMNS.join(',');
  const rows = data.entries.map(entry =>
    CSV_COLUMNS.map(column => escapeCsvField(entry[column])).join(','),
  );
  return [header, ...rows].join('\r\n');
}

export function serializeExport(data: ExportData, format: ExportFormat): string {
  return format === 'json' ? toJson(data) : toCsv(data);
}
