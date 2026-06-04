import { logger } from '../lib/logger';
import { DatabaseError } from './DatabaseError';
import type { Database } from './types';

export type Migration = {
  /** Strictly increasing from 1. Never edit a shipped migration; add a new one. */
  version: number;
  statements: readonly string[];
};

export const MIGRATIONS: readonly Migration[] = [
  {
    version: 1,
    statements: [
      `CREATE TABLE entries (
        id TEXT PRIMARY KEY NOT NULL,
        type TEXT NOT NULL,
        value REAL NOT NULL,
        note TEXT,
        recorded_at TEXT NOT NULL,
        local_date TEXT NOT NULL,
        timezone TEXT NOT NULL,
        source TEXT NOT NULL,
        external_id TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )`,
      'CREATE INDEX idx_entries_type_local_date ON entries (type, local_date)',
      `CREATE UNIQUE INDEX idx_entries_source_external_id
        ON entries (source, external_id) WHERE external_id IS NOT NULL`,
      `CREATE TABLE goals (
        type TEXT PRIMARY KEY NOT NULL,
        target REAL NOT NULL,
        updated_at TEXT NOT NULL
      )`,
      `CREATE TABLE settings (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL
      )`,
    ],
  },
];

async function readSchemaVersion(db: Database): Promise<number> {
  const rows = await db.execute('PRAGMA user_version');
  const version = rows[0]?.user_version;
  return typeof version === 'number' ? version : 0;
}

function assertValidMigrations(migrations: readonly Migration[]): void {
  const versions = migrations.map(migration => migration.version);
  const hasInvalidVersion = versions.some(
    version => !Number.isInteger(version) || version < 1,
  );
  if (hasInvalidVersion || new Set(versions).size !== versions.length) {
    throw new DatabaseError(
      'migration',
      'Migration versions must be unique positive integers.',
    );
  }
}

async function applyMigration(db: Database, migration: Migration): Promise<void> {
  await db.transaction(async tx => {
    for (const statement of migration.statements) {
      await tx.execute(statement);
    }
    // PRAGMA cannot be parameterised; the version is a validated integer constant.
    await tx.execute(`PRAGMA user_version = ${migration.version}`);
  });
}

/** Applies every migration newer than the database's stored version, each in its own transaction. */
export async function runMigrations(
  db: Database,
  migrations: readonly Migration[] = MIGRATIONS,
): Promise<void> {
  assertValidMigrations(migrations);
  const currentVersion = await readSchemaVersion(db);
  const pending = migrations
    .filter(migration => migration.version > currentVersion)
    .sort((first, second) => first.version - second.version);

  for (const migration of pending) {
    try {
      await applyMigration(db, migration);
    } catch (error) {
      logger.error('Database migration failed', { version: migration.version });
      throw error instanceof DatabaseError
        ? error
        : new DatabaseError('migration', `Migration ${migration.version} failed.`, error);
    }
  }
}
