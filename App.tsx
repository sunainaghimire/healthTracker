import { StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppTabs } from './src/navigation/AppTabs';
import { DatabaseGate } from './src/screens/DatabaseGate';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <DatabaseGate>
        <AppTabs />
      </DatabaseGate>
    </SafeAreaProvider>
  );
}

export default App;
