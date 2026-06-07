export const weightStrings = {
  title: 'Weight',
  unitKg: 'kg',
  unitLb: 'lb',
  unitNameKg: 'kilograms',
  unitNameLb: 'pounds',
  withUnit: (amount: string, unit: string): string => `${amount} ${unit}`,
  latestAccessibilityLabel: (amount: string, unitName: string): string =>
    `Latest weight ${amount} ${unitName}`,
  emptyHint: 'No weight logged yet. Add a reading whenever you like.',
  trendSincePrevious: (change: string, unit: string): string =>
    `Change since previous entry: ${change} ${unit}`,
  trendNoChange: 'No change since previous entry',
  logButton: 'Log weight',
  logAccessibilityLabel: 'Log a new weight',
  editButton: 'Edit latest',
  editAccessibilityLabel: 'Edit your latest weight entry',
  addTitle: 'Log weight',
  editTitle: 'Edit weight',
  inputLabel: (unitName: string): string => `Weight in ${unitName}`,
  invalidBetween: (min: string, max: string, unit: string): string =>
    `Please enter a weight between ${min} and ${max} ${unit}.`,
};
