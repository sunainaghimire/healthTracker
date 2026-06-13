import { useEffect } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { en } from '../../../i18n/en';
import { useTheme } from '../../../theme/useTheme';
import { useOnboarding } from '../hooks/useOnboarding';
import { ONBOARDING_STEPS, type OnboardingStepId } from '../services/onboardingSteps';
import { PermissionsStep } from './PermissionsStep';

const SCREEN_PADDING = 24;
const MIN_TOUCH_TARGET = 48;
const DOT_SIZE = 10;

type StepContent = { title: string; paragraphs: readonly string[] };

const STEP_CONTENT: Record<OnboardingStepId, StepContent> = {
  purpose: { title: en.onboarding.purposeTitle, paragraphs: en.onboarding.purposeBody },
  privacy: {
    title: en.onboarding.privacyTitle,
    paragraphs: [...en.onboarding.privacyBody, en.settings.disclaimer],
  },
  permissions: {
    title: en.onboarding.permissionsTitle,
    paragraphs: [en.onboarding.permissionsIntro],
  },
};

type Props = {
  /** Called when the user finishes or skips. Nothing is asked of the user before this. */
  onFinish: () => void;
};

/** The first-launch walkthrough: what the app does and how it treats your data. Always skippable. */
export function OnboardingFlow({ onFinish }: Props): React.JSX.Element {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { index, isFirst, isLast, next, back } = useOnboarding(ONBOARDING_STEPS.length);
  const content = STEP_CONTENT[ONBOARDING_STEPS[index]];

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (isFirst) {
        return false;
      }
      back();
      return true;
    });
    return () => subscription.remove();
  }, [isFirst, back]);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.background, paddingTop: insets.top, paddingBottom: insets.bottom },
      ]}>
      <View style={styles.topBar}>
        <Text style={[styles.stepText, { color: theme.textMuted }]}>
          {en.onboarding.stepOf(index + 1, ONBOARDING_STEPS.length)}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={en.onboarding.skipAccessibilityLabel}
          onPress={onFinish}
          style={styles.textButton}>
          <Text style={[styles.textButtonLabel, { color: theme.accent }]}>
            {en.onboarding.skip}
          </Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
          {content.title}
        </Text>
        {content.paragraphs.map(paragraph => (
          <Text key={paragraph} style={[styles.paragraph, { color: theme.text }]}>
            {paragraph}
          </Text>
        ))}
        {ONBOARDING_STEPS[index] === 'permissions' && <PermissionsStep />}
      </ScrollView>

      <View style={styles.footer}>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.dots}>
          {ONBOARDING_STEPS.map((step, position) => (
            <View
              key={step}
              style={[
                styles.dot,
                { backgroundColor: position === index ? theme.accent : theme.track },
              ]}
            />
          ))}
        </View>
        <View style={styles.buttons}>
          {!isFirst && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={en.onboarding.back}
              onPress={back}
              style={[styles.button, styles.outlinedButton, { borderColor: theme.track }]}>
              <Text style={[styles.buttonText, { color: theme.text }]}>{en.onboarding.back}</Text>
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isLast ? en.onboarding.start : en.onboarding.next}
            onPress={isLast ? onFinish : next}
            style={[styles.button, styles.primaryButton, { backgroundColor: theme.accent }]}>
            <Text style={[styles.buttonText, { color: theme.onAccent }]}>
              {isLast ? en.onboarding.start : en.onboarding.next}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SCREEN_PADDING,
  },
  stepText: { fontSize: 14 },
  textButton: {
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textButtonLabel: { fontSize: 16, fontWeight: '600' },
  body: { paddingHorizontal: SCREEN_PADDING, paddingVertical: 16, gap: 16, flexGrow: 1 },
  title: { fontSize: 32, fontWeight: '700' },
  paragraph: { fontSize: 18, lineHeight: 26 },
  footer: { paddingHorizontal: SCREEN_PADDING, paddingBottom: 16, gap: 16 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: DOT_SIZE, height: DOT_SIZE, borderRadius: DOT_SIZE / 2 },
  buttons: { flexDirection: 'row', gap: 12 },
  button: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlinedButton: { borderWidth: 1 },
  primaryButton: { flex: 2 },
  buttonText: { fontSize: 18, fontWeight: '600' },
});
