export type DatabaseErrorKind = 'migration' | 'invalid_row';

/** Expected database failures, mapped from low-level driver errors. */
export class DatabaseError extends Error {
  readonly kind: DatabaseErrorKind;
  readonly cause: unknown;

  constructor(kind: DatabaseErrorKind, message: string, cause?: unknown) {
    super(message);
    this.name = 'DatabaseError';
    this.kind = kind;
    this.cause = cause;
  }
}
