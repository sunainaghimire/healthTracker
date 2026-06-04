import { createSqliteWaterRepository } from './sqliteWaterRepository';
import type { Database, SqlRow, SqlValue } from './types';
import type { WaterEntry } from '../features/entries/types';

type RecordedCall = { sql: string; params: SqlValue[] | undefined };

function createRecordingDatabase(rows: SqlRow[] = []): Database & { calls: RecordedCall[] } {
  const calls: RecordedCall[] = [];
  const execute = async (sql: string, params?: SqlValue[]): Promise<SqlRow[]> => {
    calls.push({ sql, params });
    return rows;
  };
  return {
    execute,
    transaction: async run => run({ execute }),
    calls,
  };
}

const NOW = new Date('2026-06-01T03:00:00.000Z');
const ENTRY: WaterEntry = {
  id: 'entry-1',
  type: 'water',
  value: 250,
  recordedAt: '2026-06-01T02:30:00.000Z',
  localDate: '2026-06-01',
  timezone: 'Asia/Kathmandu',
  source: 'manual',
};
const ENTRY_ROW: SqlRow = {
  id: 'entry-1',
  value: 250,
  recorded_at: '2026-06-01T02:30:00.000Z',
  local_date: '2026-06-01',
  timezone: 'Asia/Kathmandu',
  source: 'manual',
};

describe('createSqliteWaterRepository', () => {
  it('inserts an entry idempotently with canonical values and timestamps', async () => {
    const db = createRecordingDatabase();
    await createSqliteWaterRepository(db, () => NOW).addEntry(ENTRY);

    expect(db.calls[0].sql).toContain('ON CONFLICT(id) DO NOTHING');
    expect(db.calls[0].params).toEqual([
      'entry-1',
      250,
      '2026-06-01T02:30:00.000Z',
      '2026-06-01',
      'Asia/Kathmandu',
      'manual',
      NOW.toISOString(),
      NOW.toISOString(),
    ]);
  });

  it('updates only the amount and stamps updated_at', async () => {
    const db = createRecordingDatabase();
    await createSqliteWaterRepository(db, () => NOW).updateEntryAmount('entry-1', 500);

    expect(db.calls[0].params).toEqual([500, NOW.toISOString(), 'entry-1']);
  });

  it('deletes by id', async () => {
    const db = createRecordingDatabase();
    await createSqliteWaterRepository(db).deleteEntry('entry-1');

    expect(db.calls[0].params).toEqual(['entry-1']);
  });

  it('maps rows for a day into entries', async () => {
    const db = createRecordingDatabase([ENTRY_ROW]);
    const entries = await createSqliteWaterRepository(db).getEntriesForDate('2026-06-01');

    expect(entries).toEqual([ENTRY]);
    expect(db.calls[0].params).toEqual(['2026-06-01']);
  });

  it('rejects a row with a wrong column type instead of passing bad data on', async () => {
    const db = createRecordingDatabase([{ ...ENTRY_ROW, value: 'lots' }]);

    await expect(
      createSqliteWaterRepository(db).getEntriesForDate('2026-06-01'),
    ).rejects.toMatchObject({ name: 'DatabaseError', kind: 'invalid_row' });
  });

  it('rejects a row from an unexpected source', async () => {
    const db = createRecordingDatabase([{ ...ENTRY_ROW, source: 'healthkit' }]);

    await expect(
      createSqliteWaterRepository(db).getEntriesForDate('2026-06-01'),
    ).rejects.toMatchObject({ kind: 'invalid_row' });
  });

  it('returns daily totals for an inclusive date range', async () => {
    const db = createRecordingDatabase([
      { local_date: '2026-05-30', total_ml: 1500 },
      { local_date: '2026-06-01', total_ml: 750 },
    ]);
    const totals = await createSqliteWaterRepository(db).getDailyTotals({
      startDate: '2026-05-30',
      endDate: '2026-06-01',
    });

    expect(totals).toEqual([
      { localDate: '2026-05-30', totalMl: 1500 },
      { localDate: '2026-06-01', totalMl: 750 },
    ]);
    expect(db.calls[0].params).toEqual(['2026-05-30', '2026-06-01']);
  });

  it('returns null when no goal is stored, and the target when one is', async () => {
    expect(await createSqliteWaterRepository(createRecordingDatabase()).getGoalMl()).toBeNull();
    expect(
      await createSqliteWaterRepository(createRecordingDatabase([{ target: 2500 }])).getGoalMl(),
    ).toBe(2500);
  });

  it('returns null when no unit system is stored, and the stored one when present', async () => {
    expect(await createSqliteWaterRepository(createRecordingDatabase()).getUnitSystem()).toBeNull();
    expect(
      await createSqliteWaterRepository(
        createRecordingDatabase([{ value: 'imperial' }]),
      ).getUnitSystem(),
    ).toBe('imperial');
  });

  it('rejects an unknown stored unit system', async () => {
    const db = createRecordingDatabase([{ value: 'cubits' }]);

    await expect(createSqliteWaterRepository(db).getUnitSystem()).rejects.toMatchObject({
      kind: 'invalid_row',
    });
  });

  it('upserts the unit system', async () => {
    const db = createRecordingDatabase();
    await createSqliteWaterRepository(db).setUnitSystem('imperial');

    expect(db.calls[0].sql).toContain('ON CONFLICT(key) DO UPDATE');
    expect(db.calls[0].params).toEqual(['unitSystem', 'imperial']);
  });

  it('upserts the goal', async () => {
    const db = createRecordingDatabase();
    await createSqliteWaterRepository(db, () => NOW).setGoalMl(2500);

    expect(db.calls[0].sql).toContain('ON CONFLICT(type) DO UPDATE');
    expect(db.calls[0].params).toEqual([2500, NOW.toISOString()]);
  });
});
