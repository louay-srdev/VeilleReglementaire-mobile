import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { store, persistor } from './src/store';
import { RootNavigator } from './navigation/AppNavigator';

const LoadingScreen = () => (
  <View style={styles.loading}>
    <ActivityIndicator size="large" color="#2563eb" />
  </View>
);

export default function App() {
  console.log('🚀 Application Starting - Veille Réglementaire');
  console.log('📱 Platform:', require('react-native').Platform.OS);
  console.log('🔧 Environment:', __DEV__ ? 'Development' : 'Production');
  
  return (
    <Provider store={store}>
      <PersistGate loading={<LoadingScreen />} persistor={persistor}>
        <StatusBar style="auto" />
        <RootNavigator />
      </PersistGate>
    </Provider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f7fa',
  },
});
