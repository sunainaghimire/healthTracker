import { runMigrations } from './migrations';
import { openDatabase } from './expoSqliteDatabase';
import type { Database } from './types';

export { DatabaseError } from './DatabaseError';
export type { Database, SqlExecutor, SqlRow, SqlValue } from './types';

/** Opens the on-device database and brings its schema up to date. */
export async function initializeDatabase(): Promise<Database> {
  const database = openDatabase();
  await runMigrations(database);
  return database;
}
