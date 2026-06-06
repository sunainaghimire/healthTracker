import { useColorScheme } from 'react-native';
import { useThemePreference } from './ThemePreferenceContext';

export type Theme = {
  background: string;
  card: string;
  text: string;
  textMuted: string;
  accent: string;
  onAccent: string;
  track: string;
  snackbar: string;
  onSnackbar: string;
  snackbarAction: string;
};

const LIGHT_THEME: Theme = {
  background: '#F2F4F7',
  card: '#FFFFFF',
  text: '#101828',
  textMuted: '#475467',
  accent: '#0B6BCB',
  onAccent: '#FFFFFF',
  track: '#D0D5DD',
  snackbar: '#101828',
  onSnackbar: '#FFFFFF',
  snackbarAction: '#8FC1FF',
};

const DARK_THEME: Theme = {
  background: '#0B0F14',
  card: '#1A2028',
  text: '#F2F4F7',
  textMuted: '#B0B8C4',
  accent: '#7DB8FF',
  onAccent: '#0B1B2B',
  track: '#3A4452',
  snackbar: '#E4E7EC',
  onSnackbar: '#101828',
  snackbarAction: '#0B5BB0',
};

/** Whether the app is showing dark colors, from the user's theme choice or else the device setting. */
export function useIsDarkTheme(): boolean {
  const deviceScheme = useColorScheme();
  const preference = useThemePreference()?.preference ?? 'system';
  return preference === 'system' ? deviceScheme === 'dark' : preference === 'dark';
}

export function useTheme(): Theme {
  return useIsDarkTheme() ? DARK_THEME : LIGHT_THEME;
}
