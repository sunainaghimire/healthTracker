import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../../theme/useTheme';
import { healthSyncStrings, useHealthProvider, useHealthSync } from '../../health-sync';
import { useNotificationScheduler } from '../../reminders';

const MIN_TOUCH_TARGET = 48;

type Outcome = 'idle' | 'allowed' | 'denied';

type OptionProps = {
  title: string;
  body: string;
  buttonLabel: string;
  outcome: Outcome;
  allowedText: string;
  deniedText: string;
  onPress: () => void;
};

function Option({
  title,
  body,
  buttonLabel,
  outcome,
  allowedText,
  deniedText,
  onPress,
}: OptionProps): React.JSX.Element {
  const theme = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: theme.card }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
        {title}
      </Text>
      <Text style={[styles.body, { color: theme.text }]}>{body}</Text>
      {outcome === 'idle' ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={buttonLabel}
          onPress={onPress}
          style={[styles.button, { borderColor: theme.accent }]}>
          <Text style={[styles.buttonText, { color: theme.text }]}>{buttonLabel}</Text>
        </Pressable>
      ) : (
        <Text accessibilityLiveRegion="polite" style={[styles.body, { color: theme.textMuted }]}>
          {outcome === 'allowed' ? `✓ ${allowedText}` : deniedText}
        </Text>
      )}
    </View>
  );
}

/**
 * The optional third screen: notifications and health data, each explained first and each only asked for
 * when tapped. Skipping both is fine; nothing here is required to use the app.
 */
export function PermissionsStep(): React.JSX.Element {
  const scheduler = useNotificationScheduler();
  const provider = useHealthProvider();
  const health = useHealthSync();
  const [notifications, setNotifications] = useState<Outcome>('idle');
  const [healthOutcome, setHealthOutcome] = useState<Outcome>('idle');

  const store =
    provider.source === 'healthkit'
      ? healthSyncStrings.storeNameHealthKit
      : healthSyncStrings.storeNameHealthConnect;
  const isHealthAvailable = health.state.status === 'ready' && health.state.access !== 'unavailable';

  const allowNotifications = async (): Promise<void> => {
    try {
      setNotifications((await scheduler.requestPermission()) ? 'allowed' : 'denied');
    } catch {
      setNotifications('denied');
    }
  };
  const connectHealth = async (): Promise<void> => {
    setHealthOutcome((await health.connect()) ? 'allowed' : 'denied');
  };

  return (
    <>
      <Option
        title={healthSyncStrings.onboardingNotificationsTitle}
        body={healthSyncStrings.onboardingNotificationsBody}
        buttonLabel={healthSyncStrings.onboardingAllowNotifications}
        outcome={notifications}
        allowedText={healthSyncStrings.onboardingNotificationsDone}
        deniedText={healthSyncStrings.onboardingNotificationsDenied}
        onPress={allowNotifications}
      />
      {isHealthAvailable && (
        <Option
          title={healthSyncStrings.onboardingHealthTitle}
          body={healthSyncStrings.explanation(store)}
          buttonLabel={healthSyncStrings.connect(store)}
          outcome={healthOutcome}
          allowedText={healthSyncStrings.onboardingHealthDone}
          deniedText={healthSyncStrings.onboardingHealthDenied}
          onPress={connectHealth}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: 16, gap: 10 },
  title: { fontSize: 18, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 22 },
  button: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  buttonText: { fontSize: 16, fontWeight: '600' },
});
