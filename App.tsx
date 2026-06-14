import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { HealthSyncRunner } from './src/features/health-sync';
import { OnboardingGate } from './src/features/onboarding';
import { AppTabs } from './src/navigation/AppTabs';
import { DatabaseGate } from './src/screens/DatabaseGate';
import { useIsDarkTheme } from './src/theme/useTheme';

/** Needs to sit inside the gate so it follows the user's theme choice. */
function ThemedStatusBar(): React.JSX.Element {
  return <StatusBar barStyle={useIsDarkTheme() ? 'light-content' : 'dark-content'} />;
}

function App() {
  return (
    <SafeAreaProvider>
      <DatabaseGate>
        <ThemedStatusBar />
        <OnboardingGate>
          <HealthSyncRunner />
          <AppTabs />
        </OnboardingGate>
      </DatabaseGate>
    </SafeAreaProvider>
  );
}

export default App;
