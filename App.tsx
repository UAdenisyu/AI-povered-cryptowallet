import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { PrivyProvider } from './src/providers/PrivyProvider';
import { WalletConnectProvider } from './src/providers/WalletConnectProvider';
import { AppNavigator } from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <WalletConnectProvider>
        <PrivyProvider>
          <StatusBar style="light" />
          <AppNavigator />
        </PrivyProvider>
      </WalletConnectProvider>
    </SafeAreaProvider>
  );
}
