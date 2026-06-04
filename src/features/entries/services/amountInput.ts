/**
 * Turns what the user typed into a number, or null if it is not a plain number.
 * Accepts "250", "250.5" and "250,5". Range checks are done by the caller.
 */
export function parseAmountInput(text: string): number | null {
  const normalized = text.trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(normalized)) {
    return null;
  }
  return Number(normalized);
}
