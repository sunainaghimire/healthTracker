const RADIX = 36;
const RANDOM_SUFFIX_LENGTH = 8;

/** Client-generated id so repeated writes and future imports can be deduplicated. */
export function createClientId(now: Date = new Date()): string {
  const randomSuffix = Math.random()
    .toString(RADIX)
    .slice(2, 2 + RANDOM_SUFFIX_LENGTH);
  return `${now.getTime().toString(RADIX)}-${randomSuffix}`;
}
