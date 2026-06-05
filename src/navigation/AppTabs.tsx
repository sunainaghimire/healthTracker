import { useMemo } from 'react';
import { useColorScheme } from 'react-native';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  useIsFocused,
  type Theme as NavigationTheme,
} from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { en } from '../i18n/en';
import { HistoryScreen } from '../screens/HistoryScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { useTheme } from '../theme/useTheme';

type TabParamList = {
  Home: undefined;
  History: undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();

/** History reloads every time its tab is shown, so it never lags behind what was logged on Home. */
function HistoryTab(): React.JSX.Element {
  return <HistoryScreen isActive={useIsFocused()} />;
}

/** Home picks up changes made in History (for example edited entries) when its tab is shown again. */
function HomeTab(): React.JSX.Element {
  return <HomeScreen isActive={useIsFocused()} />;
}

const renderNoIcon = (): null => null;

export function AppTabs(): React.JSX.Element {
  const theme = useTheme();
  const baseTheme = useColorScheme() === 'dark' ? DarkTheme : DefaultTheme;
  const navigationTheme = useMemo<NavigationTheme>(
    () => ({
      ...baseTheme,
      colors: {
        ...baseTheme.colors,
        background: theme.background,
        card: theme.card,
        text: theme.text,
        primary: theme.accent,
        border: theme.track,
      },
    }),
    [baseTheme, theme],
  );

  return (
    <NavigationContainer theme={navigationTheme}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarIcon: renderNoIcon,
          tabBarLabelStyle: { fontSize: 16, fontWeight: '600' },
        }}>
        <Tab.Screen name="Home" component={HomeTab} options={{ title: en.tabs.home }} />
        <Tab.Screen name="History" component={HistoryTab} options={{ title: en.tabs.history }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
