 

/**
 * Logs to the console in development builds only.
 * Never pass health values, tokens or personal data in `context`.
 */
function log(
  level: 'warn' | 'error',
  message: string,
  context?: Record<string, string | number | boolean>,
): void {
  if (!__DEV__) {
    return;
  }
  console[level](message, context ?? '');
}

export const logger = {
  warn: (message: string, context?: Record<string, string | number | boolean>) =>
    log('warn', message, context),
  error: (
    message: string,
    context?: Record<string, string | number | boolean>,
  ) => log('error', message, context),
};
