import { openDatabaseSync, type SQLiteBindValue } from 'expo-sqlite';
import { DatabaseError } from './DatabaseError';
import type { Database, SqlRow, SqlValue } from './types';

const DATABASE_NAME = 'healthtracker.db';

function toSqlValue(value: unknown): SqlValue {
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (value === null || typeof value === 'string' || typeof value === 'number') return value;
  throw new DatabaseError('invalid_row', 'Unsupported column type in query result.');
}

function toSqlRow(row: Record<string, unknown>): SqlRow {
  const result: SqlRow = {};
  for (const [column, value] of Object.entries(row)) result[column] = toSqlValue(value);
  return result;
}

type Queryable = {
  getAllAsync: (sql: string, params: SQLiteBindValue[]) => Promise<Record<string, unknown>[]>;
};

async function query(target: Queryable, sql: string, params: SqlValue[] = []): Promise<SqlRow[]> {
  return (await target.getAllAsync(sql, params)).map(toSqlRow);
}

function createQueue(): <T>(task: () => Promise<T>) => Promise<T> {
  let tail: Promise<unknown> = Promise.resolve();
  return task => {
    const result = tail.then(task, task);
    tail = result.catch(() => undefined);
    return result;
  };
}

/** Opens the app database with Expo SQLite. Call `runMigrations` before using it. */
export function openDatabase(): Database {
  const connection = openDatabaseSync(DATABASE_NAME);
  connection.execSync('PRAGMA journal_mode = WAL');
  const enqueue = createQueue();
  return {
    execute: (sql, params) => enqueue(() => query(connection, sql, params)),
    transaction: run => enqueue(() =>
      connection.withExclusiveTransactionAsync(async txn => {
        await run({ execute: (sql, params) => query(txn, sql, params) });
      }),
    ),
  };
}
