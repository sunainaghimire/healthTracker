export type SqlValue = string | number | null;
export type SqlRow = Record<string, SqlValue>;

/** Runs one statement and returns its rows (empty for writes). */
export interface SqlExecutor {
  execute(sql: string, params?: SqlValue[]): Promise<SqlRow[]>;
}

/** The minimal database contract the app depends on, so the driver can be swapped or faked in tests. */
export interface Database extends SqlExecutor {
  /** Runs `run` atomically: everything is committed, or rolled back if it throws. */
  transaction(run: (tx: SqlExecutor) => Promise<void>): Promise<void>;
}
