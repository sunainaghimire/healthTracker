export type OnboardingStepId = 'purpose' | 'privacy' | 'permissions';

/** The walkthrough screens, in order. Three is the most the product allows, and every one can be skipped. */
export const ONBOARDING_STEPS: readonly OnboardingStepId[] = ['purpose', 'privacy', 'permissions'];
