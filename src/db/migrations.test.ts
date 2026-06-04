import { DatabaseError } from './DatabaseError';

import { MIGRATIONS, runMigrations, type Migration } from './migrations';
import type { Database, SqlExecutor, SqlRow, SqlValue } from './types';

jest.mock('../lib/logger');

type FakeDatabase =Database & { executed: string[]; schemaVersion: number };

function createFakeDatabase(initialVersion: number, failOn?: string): FakeDatabase {
  const state = { executed: [] as string[], schemaVersion: initialVersion };
  const execute = async (sql: string, _params?: SqlValue[]): Promise<SqlRow[]> => {
    if (failOn !== undefined && sql.includes(failOn)) {
      throw new Error('boom');
    }
    state.executed.push(sql);
    const match = /^PRAGMA user_version = (\d+)$/.exec(sql);
    if (match) {
      state.schemaVersion = Number(match[1]);
    }
    return sql === 'PRAGMA user_version' ? [{ user_version: state.schemaVersion }] : [];
  };
  return {
    execute,
    transaction: async (run: (tx: SqlExecutor) => Promise<void>) => run({ execute }),
    get executed() {
      return state.executed;
    },
    get schemaVersion() {
      return state.schemaVersion;
    },
  };
}

const TEST_MIGRATIONS: readonly Migration[] = [
  { version: 2, statements: ['CREATE TABLE two (id TEXT)'] },
  { version: 1, statements: ['CREATE TABLE one (id TEXT)'] },
];

describe('runMigrations', () => {
  it('applies every migration to a new database, oldest first, and records the version', async () => {
    const db = createFakeDatabase(0);
    await runMigrations(db, TEST_MIGRATIONS);

    const created = db.executed.filter(sql => sql.startsWith('CREATE'));
    expect(created).toEqual(['CREATE TABLE one (id TEXT)', 'CREATE TABLE two (id TEXT)']);
    expect(db.schemaVersion).toBe(2);
  });

  it('skips migrations that are already applied', async () => {
    const db = createFakeDatabase(1);
    await runMigrations(db, TEST_MIGRATIONS);

    expect(db.executed.filter(sql => sql.startsWith('CREATE'))).toEqual([
      'CREATE TABLE two (id TEXT)',
    ]);
    expect(db.schemaVersion).toBe(2);
  });

  it('does nothing when the database is up to date', async () => {
    const db = createFakeDatabase(2);
    await runMigrations(db, TEST_MIGRATIONS);

    expect(db.executed).toEqual(['PRAGMA user_version']);
  });

  it('wraps a failing migration in a DatabaseError', async () => {
    const db = createFakeDatabase(0, 'CREATE TABLE two');
    await expect(runMigrations(db, TEST_MIGRATIONS)).rejects.toMatchObject({
      name: 'DatabaseError',
      kind: 'migration',
    });
    await expect(runMigrations(db, TEST_MIGRATIONS)).rejects.toBeInstanceOf(DatabaseError);
  });

  it('rejects a migration with an invalid version', async () => {
    const db = createFakeDatabase(0);
    await expect(
      runMigrations(db, [{ version: 0, statements: [] }]),
    ).rejects.toMatchObject({ kind: 'migration' });
  });

  it('rejects duplicate migration versions', async () => {
    const db = createFakeDatabase(0);
    await expect(
      runMigrations(db, [
        { version: 1, statements: [] },
        { version: 1, statements: [] },
      ]),
    ).rejects.toMatchObject({ kind: 'migration' });
  });
});

describe('shipped migrations', () => {
  it('has strictly increasing versions starting at 1', () => {
    const versions = MIGRATIONS.map(migration => migration.version);
    expect(versions).toEqual(versions.map((_, index) => index + 1));
  });

  it('creates the entries, goals and settings tables in the first migration', () => {
    const sql = MIGRATIONS[0].statements.join('\n');
    expect(sql).toContain('CREATE TABLE entries');
    expect(sql).toContain('CREATE TABLE goals');
    expect(sql).toContain('CREATE TABLE settings');
  });
});
