export const en = {
  home: {
    title: 'Today',
  },
  water: {
    title: 'Water',
    progress: (totalMl: string, goalMl: string): string =>
      `${totalMl} of ${goalMl} ml`,
    emptyHint: 'No water logged yet. Tap a button to add your first glass.',
    quickAddLabel: (amountMl: number): string => `+${amountMl} ml`,
    quickAddAccessibilityLabel: (amountMl: number): string =>
      `Add ${amountMl} millilitres of water`,
    invalidAmount: 'Please enter an amount between 1 and 5,000 ml.',
    added: (amountMl: number): string => `Added ${amountMl} ml`,
    undo: 'Undo',
    undoAccessibilityLabel: 'Undo last water entry',
    reminderToggleLabel: 'Hourly water reminder',
    reminderToggleHint: 'Shows an alert while the app is open.',
    reminderTitle: 'Time for a glass of water?',
    reminderMessage: 'A quick sip is just one tap away.',
    reminderLog: (amountMl: number): string => `Log ${amountMl} ml`,
    reminderDismiss: 'Not now',
    customButton: 'Custom',
    customAccessibilityLabel: 'Add a custom amount of water',
    customTitle: 'Add water',
    amountInputLabel: 'Amount in millilitres',
    unitMl: 'ml',
    amountMl: (amount: string): string => `${amount} ml`,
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
