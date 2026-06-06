export type OnboardingStepId = 'purpose' | 'privacy';

/**
 * The walkthrough screens, in order (three at most). The optional permissions step comes
 * later, once `reminders` and `health-sync` can ask for them.
 */
export const ONBOARDING_STEPS: readonly OnboardingStepId[] = ['purpose', 'privacy'];
