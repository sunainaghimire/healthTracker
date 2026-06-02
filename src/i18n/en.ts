export const en = {
  home: {
    title: 'Today',
  },
  water: {
    title: 'Water',
    progress: (total: string, goal: string, unit: string): string =>
      `${total} of ${goal} ${unit}`,
    emptyHint: 'No water logged yet. Tap a button to add your first glass.',
    quickAddLabel: (amount: string): string => `+${amount}`,
    quickAddAccessibilityLabel: (amount: string, unitName: string): string =>
      `Add ${amount} ${unitName} of water`,
    invalidAmountBetween: (min: string, max: string, unit: string): string =>
      `Please enter an amount between ${min} and ${max} ${unit}.`,
    invalidGoalBetween: (min: string, max: string, unit: string): string =>
      `Please enter a goal between ${min} and ${max} ${unit}.`,
    added: (amount: string): string => `Added ${amount}`,
    undo: 'Undo',
    undoAvailable: 'Undo is available for a few seconds.',
    undoAccessibilityLabel: 'Undo last water entry',
    reminderToggleLabel: 'Hourly water reminder',
    reminderToggleHint: 'Shows an alert while the app is open.',
    reminderTitle: 'Time for a glass of water?',
    reminderMessage: 'A quick sip is just one tap away.',
    reminderLog: (amount: string): string => `Log ${amount}`,
    reminderDismiss: 'Not now',
    customButton: 'Custom',
    customAccessibilityLabel: 'Add a custom amount of water',
    customTitle: 'Add water',
    amountInputLabel: (unitName: string): string => `Amount in ${unitName}`,
    unitMl: 'ml',
    unitFlOz: 'fl oz',
    unitNameMl: 'millilitres',
    unitNameFlOz: 'fluid ounces',
    amountWithUnit: (amount: string, unit: string): string => `${amount} ${unit}`,
    unitSwitchLabel: 'Use fluid ounces (fl oz)',
    unitSwitchHint: 'Your entries stay the same; only how they are shown changes.',
    editGoal: 'Edit goal',
    editGoalAccessibilityLabel: 'Edit daily water goal',
    goalTitle: 'Daily goal',
    goalInputLabel: (unitName: string): string => `Daily goal in ${unitName}`,
  },
  entries: {
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    editTitle: 'Edit entry',
    sectionTitle: "Today's entries",
    editAccessibilityLabel: (amount: string, time: string): string =>
      `Edit ${amount} entry from ${time}`,
  },
  errors: {
    invalidAmountTitle: 'That amount is not valid',
    saveFailedTitle: 'Could not save',
    saveFailed: 'That did not save. Please try again.',
  },
  status: {
    loading: 'Getting things ready…',
    loadFailedTitle: 'We could not load your data',
    loadFailedMessage: 'Please try again.',
    retry: 'Try again',
  },
};
