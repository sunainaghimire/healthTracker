import { open, type Scalar } from '@op-engineering/op-sqlite';
import { DatabaseError } from './DatabaseError';
import type { Database, SqlExecutor, SqlRow, SqlValue } from './types';

const DATABASE_NAME = 'healthtracker.db';

function toSqlValue(value: Scalar): SqlValue {
  if (typeof value === 'boolean') {
    return value ? 1 : 0;
  }
  if (value === null || typeof value === 'string' || typeof value === 'number') {
    return value;
  }
  throw new DatabaseError('invalid_row', 'Unsupported column type in query result.');
}

function toSqlRow(row: Record<string, Scalar>): SqlRow {
  const result: SqlRow = {};
  for (const [column, value] of Object.entries(row)) {
    result[column] = toSqlValue(value);
  }
  return result;
}

type DriverExecutor = {
  execute: (
    sql: string,
    params?: Scalar[],
  ) => Promise<{ rows?: Array<Record<string, Scalar>> }>;
};

function wrapExecutor(driver: DriverExecutor): SqlExecutor {
  return {
    execute: async (sql, params) => {
      const result = await driver.execute(sql, params);
      return (result.rows ?? []).map(toSqlRow);
    },
  };
}

/** Opens the app database file with op-sqlite. Call `runMigrations` before using it. */
export function openDatabase(): Database {
  const driver = open({ name: DATABASE_NAME });
  return {
    ...wrapExecutor(driver),
    transaction: run =>
      driver.transaction(async tx => {
        await run(wrapExecutor(tx));
      }),
  };
}
