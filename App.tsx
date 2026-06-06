import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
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
        <AppTabs />
      </DatabaseGate>
    </SafeAreaProvider>
  );
}

export default App;
