export type ExportEntry = {
  id: string;
  type: string;
  value: number;
  note: string | null;
  recordedAt: string;
  localDate: string;
  timezone: string;
  source: string;
  externalId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ExportGoal = {
  type: string;
  target: number;
  updatedAt: string;
};

export type ExportSetting = {
  key: string;
  value: string;
};

/** Everything stored on the device, as read from the database. */
export type DataSnapshot = {
  entries: ExportEntry[];
  goals: ExportGoal[];
  settings: ExportSetting[];
};

/** The exported file's content. `schemaVersion` changes whenever this shape changes. */
export type ExportData = DataSnapshot & {
  schemaVersion: number;
  exportedAt: string;
};

export type ExportFormat = 'json' | 'csv';
