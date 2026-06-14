import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { en } from '../../../i18n/en';
import { formatDayLabel, formatTime } from '../../../lib/format';
import { toLocalDateString } from '../../../lib/date';
import { useTheme } from '../../../theme/useTheme';
import { useRefreshWhenActive } from '../../entries';
import { useHealthSync } from '../hooks/useHealthSync';
import { useHealthProvider } from '../provider';
import { healthSyncStrings } from '../strings';
import type { HealthSource } from '../types';

const MIN_TOUCH_TARGET = 48;

function storeName(source: HealthSource | null): string {
  return source === 'healthkit'
    ? healthSyncStrings.storeNameHealthKit
    : healthSyncStrings.storeNameHealthConnect;
}

function formatLastSync(lastSyncAt: string | null): string {
  if (lastSyncAt === null) {
    return healthSyncStrings.neverSynced;
  }
  const day = toLocalDateString(new Date(lastSyncAt));
  return healthSyncStrings.lastSync(`${formatDayLabel(day)}, ${formatTime(lastSyncAt)}`);
}

type ButtonProps = { label: string; accessibilityLabel: string; isBusy?: boolean; onPress: () => void };

function ActionButton({ label, accessibilityLabel, isBusy = false, onPress }: ButtonProps): React.JSX.Element {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: isBusy, busy: isBusy }}
      disabled={isBusy}
      onPress={onPress}
      style={[styles.button, { borderColor: theme.accent }, isBusy && styles.dimmed]}>
      <Text style={[styles.buttonText, { color: theme.text }]}>{label}</Text>
    </Pressable>
  );
}

type Props = {
  /** True while Settings is showing, so a sync that ran in the background shows up. */
  isActive?: boolean;
};

/** Settings for the health store: explanation, connect or disconnect, last sync time and "Sync now". */
export function HealthSyncSection({ isActive = true }: Props): React.JSX.Element {
  const theme = useTheme();
  const provider = useHealthProvider();
  const { state, connect, disconnect, syncNow, refresh, reload } = useHealthSync();
  useRefreshWhenActive(isActive, refresh);

  if (state.status === 'loading') {
    return (
      <Text accessibilityLiveRegion="polite" style={{ color: theme.textMuted }}>
        {en.status.loading}
      </Text>
    );
  }
  if (state.status === 'error') {
    return (
      <>
        <Text style={{ color: theme.textMuted }}>{en.status.loadFailedMessage}</Text>
        <ActionButton label={en.status.retry} accessibilityLabel={en.status.retry} onPress={reload} />
      </>
    );
  }

  const { sync, access, phase, wasDenied } = state;
  const store = storeName(provider.source);

  if (access === 'unavailable') {
    return <Text style={[styles.hint, { color: theme.textMuted }]}>{healthSyncStrings.unavailable}</Text>;
  }

  const confirmConnect = (): void =>
    Alert.alert(healthSyncStrings.sectionTitle, healthSyncStrings.explanation(store), [
      { text: en.entries.cancel, style: 'cancel' },
      { text: healthSyncStrings.connect(store), onPress: () => connect() },
    ]);

  return (
    <>
      <Text style={[styles.hint, { color: theme.textMuted }]}>{healthSyncStrings.explanation(store)}</Text>
      {wasDenied && (
        <Text accessibilityLiveRegion="polite" style={[styles.hint, { color: theme.text }]}>
          {healthSyncStrings.deniedNote(store)}
        </Text>
      )}
      {sync.isEnabled ? (
        <>
          <View accessibilityLiveRegion="polite">
            <Text style={[styles.status, { color: theme.text }]}>{healthSyncStrings.connected(store)}</Text>
            <Text style={[styles.hint, { color: theme.textMuted }]}>
              {phase === 'syncing' ? healthSyncStrings.syncing : formatLastSync(sync.lastSyncAt)}
            </Text>
            {phase === 'failed' && (
              <Text style={[styles.hint, { color: theme.text }]}>{healthSyncStrings.syncFailed}</Text>
            )}
          </View>
          <Text style={[styles.hint, { color: theme.textMuted }]}>{healthSyncStrings.editedDaysNote}</Text>
          <View style={styles.buttons}>
            <ActionButton
              label={healthSyncStrings.syncNow}
              accessibilityLabel={healthSyncStrings.syncNowAccessibilityLabel}
              isBusy={phase === 'syncing'}
              onPress={() => syncNow()}
            />
            <ActionButton
              label={healthSyncStrings.disconnect}
              accessibilityLabel={healthSyncStrings.disconnectAccessibilityLabel}
              onPress={() => disconnect()}
            />
          </View>
        </>
      ) : (
        <>
          {sync.lastSyncAt !== null && (
            <Text style={[styles.hint, { color: theme.textMuted }]}>{healthSyncStrings.disconnectedNote}</Text>
          )}
          <ActionButton
            label={healthSyncStrings.connect(store)}
            accessibilityLabel={healthSyncStrings.connectAccessibilityLabel(store)}
            onPress={confirmConnect}
          />
        </>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  hint: { fontSize: 14 },
  status: { fontSize: 16, fontWeight: '600' },
  buttons: { flexDirection: 'row', gap: 12 },
  button: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  dimmed: { opacity: 0.5 },
  buttonText: { fontSize: 16, fontWeight: '600' },
});
