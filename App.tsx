import { StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DatabaseGate } from './src/screens/DatabaseGate';
import { HomeScreen } from './src/screens/HomeScreen';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <DatabaseGate>
        <HomeScreen />
      </DatabaseGate>
    </SafeAreaProvider>
  );
}

export default App;
