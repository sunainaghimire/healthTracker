export const goalsStrings = {
  title: 'Daily goals',
  hint: 'These are starting suggestions you can change any time. They are not medical advice.',
  metricWater: 'Water',
  metricSteps: 'Steps',
  metricSleep: 'Sleep',
  edit: 'Edit',
  editAccessibilityLabel: (metric: string, value: string): string =>
    `Edit ${metric} goal, currently ${value}`,
  reset: 'Reset',
  resetAccessibilityLabel: (metric: string, value: string): string =>
    `Reset ${metric} goal to the suggested ${value}`,
  stepsValue: (steps: string): string => `${steps} steps`,
  resetFailed: 'That did not save. Please try again.',
};
