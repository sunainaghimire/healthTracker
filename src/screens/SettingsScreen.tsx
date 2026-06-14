import { useCallback, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useWaterRepository } from '../features/entries';
import { GoalsSection, goalsStrings } from '../features/goals';
import { HealthSyncSection, healthSyncStrings } from '../features/health-sync';
import { useRestartOnboarding } from '../features/onboarding';
import {
  RemindersSection,
  reminderStrings,
  useNotificationScheduler,
} from '../features/reminders';
import {
  ChoiceButton,
  DeleteConfirmModal,
  PRIVACY_POLICY_URL,
  SettingsSection,
  useDeleteAllData,
  useExportData,
  useSettingsRepository,
  useUnitSetting,
} from '../features/settings';
import { en } from '../i18n/en';
import { logger } from '../lib/logger';
import { useThemePreference, type ThemePreference } from '../theme/ThemePreferenceContext';
import { useTheme } from '../theme/useTheme';

const SCREEN_PADDING = 16;
const MIN_TOUCH_TARGET = 48;

const THEME_CHOICES: readonly { value: ThemePreference; label: string }[] = [
  { value: 'system', label: en.settings.themeSystem },
  { value: 'light', label: en.settings.themeLight },
  { value: 'dark', label: en.settings.themeDark },
];

type Props = {
  /** True while the Settings tab is showing, so goals changed elsewhere are picked up. */
  isActive?: boolean;
};

export function SettingsScreen({ isActive = true }: Props): React.JSX.Element {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const settingsRepository = useSettingsRepository();
  const themePreference = useThemePreference();
  const { unitSystem, setUnitSystem, reload: reloadUnits } = useUnitSetting(useWaterRepository());
  const { status: exportStatus, exportData } = useExportData(settingsRepository);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  const restartOnboarding = useRestartOnboarding();
  const notificationScheduler = useNotificationScheduler();
  const handleDeleted = useCallback((): void => {
    themePreference?.reset();
    reloadUnits();
    setIsDeleteOpen(false);
    // The saved reminder settings were deleted too, so nothing may stay scheduled.
    notificationScheduler.cancelAll().catch(() => logger.error('Failed to cancel reminders'));
    // The "finished" flag was deleted with everything else, so the walkthrough shows again.
    restartOnboarding();
  }, [themePreference, reloadUnits, restartOnboarding, notificationScheduler]);
  const { status: deleteStatus, deleteAll, dismiss } = useDeleteAllData(
    settingsRepository,
    handleDeleted,
  );

  const handleToggleUnits = async (isImperial: boolean): Promise<void> => {
    setSaveFailed(!(await setUnitSystem(isImperial ? 'imperial' : 'metric')));
  };
  const handleChooseTheme = async (value: ThemePreference): Promise<void> => {
    if (themePreference !== null) {
      setSaveFailed(!(await themePreference.setPreference(value)));
    }
  };
  const privacyUrl = PRIVACY_POLICY_URL;
  const closeDelete = (): void => {
    setIsDeleteOpen(false);
    dismiss();
  };

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + SCREEN_PADDING, paddingBottom: insets.bottom + SCREEN_PADDING },
      ]}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
        {en.settings.title}
      </Text>
      {saveFailed && (
        <Text accessibilityLiveRegion="polite" accessibilityRole="alert" style={{ color: theme.text }}>
          {en.errors.saveFailed}
        </Text>
      )}

      <SettingsSection title={goalsStrings.title}>
        <GoalsSection unitSystem={unitSystem} isActive={isActive} />
      </SettingsSection>

      <SettingsSection title={en.settings.unitsTitle}>
        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={[styles.rowLabel, { color: theme.text }]}>{en.water.unitSwitchLabel}</Text>
            <Text style={[styles.hint, { color: theme.textMuted }]}>{en.water.unitSwitchHint}</Text>
          </View>
          <Switch
            accessibilityLabel={en.water.unitSwitchLabel}
            value={unitSystem === 'imperial'}
            onValueChange={handleToggleUnits}
          />
        </View>
      </SettingsSection>

      <SettingsSection title={healthSyncStrings.sectionTitle}>
        <HealthSyncSection isActive={isActive} />
      </SettingsSection>

      <SettingsSection title={reminderStrings.sectionTitle}>
        <RemindersSection />
      </SettingsSection>

      <SettingsSection title={en.settings.themeTitle}>
        <View accessibilityRole="radiogroup" style={styles.choices}>
          {THEME_CHOICES.map(choice => (
            <ChoiceButton
              key={choice.value}
              label={choice.label}
              isSelected={(themePreference?.preference ?? 'system') === choice.value}
              onPress={() => handleChooseTheme(choice.value)}
            />
          ))}
        </View>
      </SettingsSection>

      <SettingsSection title={en.settings.exportTitle}>
        <Text style={[styles.hint, { color: theme.textMuted }]}>{en.settings.exportHint}</Text>
        <View style={styles.choices}>
          <ActionButton
            label={en.settings.exportJson}
            isBusy={exportStatus === 'working'}
            onPress={() => exportData('json')}
          />
          <ActionButton
            label={en.settings.exportCsv}
            isBusy={exportStatus === 'working'}
            onPress={() => exportData('csv')}
          />
        </View>
        {exportStatus === 'working' && (
          <Text accessibilityLiveRegion="polite" style={{ color: theme.textMuted }}>
            {en.settings.exporting}
          </Text>
        )}
        {exportStatus === 'error' && (
          <Text accessibilityLiveRegion="polite" accessibilityRole="alert" style={{ color: theme.text }}>
            {en.settings.exportFailed}
          </Text>
        )}
      </SettingsSection>

      <SettingsSection title={en.settings.deleteSectionTitle}>
        <Text style={[styles.hint, { color: theme.textMuted }]}>{en.settings.deleteHint}</Text>
        <ActionButton label={en.settings.deleteButton} onPress={() => setIsDeleteOpen(true)} />
        {deleteStatus === 'done' && (
          <Text accessibilityLiveRegion="polite" style={{ color: theme.text }}>
            {en.settings.deleteDone}
          </Text>
        )}
      </SettingsSection>

      <SettingsSection title={en.settings.aboutTitle}>
        <Text style={{ color: theme.text }}>{en.settings.disclaimer}</Text>
        {privacyUrl !== null && (
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={en.settings.privacyPolicy}
            onPress={() => Linking.openURL(privacyUrl)}
            style={styles.link}>
            <Text style={[styles.linkText, { color: theme.accent }]}>{en.settings.privacyPolicy}</Text>
          </Pressable>
        )}
      </SettingsSection>

      <DeleteConfirmModal
        isVisible={isDeleteOpen}
        isWorking={deleteStatus === 'working'}
        hasError={deleteStatus === 'error'}
        onConfirm={deleteAll}
        onCancel={closeDelete}
      />
    </ScrollView>
  );
}

type ActionButtonProps = {
  label: string;
  isBusy?: boolean;
  onPress: () => void;
};

function ActionButton({ label, isBusy = false, onPress }: ActionButtonProps): React.JSX.Element {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isBusy, busy: isBusy }}
      disabled={isBusy}
      onPress={onPress}
      style={[styles.action, { borderColor: theme.accent }, isBusy && styles.dimmed]}>
      <Text style={[styles.actionText, { color: theme.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: SCREEN_PADDING, gap: SCREEN_PADDING },
  title: { fontSize: 32, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowText: { flex: 1 },
  rowLabel: { fontSize: 16 },
  hint: { fontSize: 14 },
  choices: { flexDirection: 'row', gap: 12 },
  action: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  actionText: { fontSize: 16, fontWeight: '600' },
  dimmed: { opacity: 0.5 },
  link: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center' },
  linkText: { fontSize: 16, fontWeight: '600' },
});
