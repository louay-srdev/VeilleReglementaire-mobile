import { Platform } from 'react-native';


const getBaseUrl = (): string => {
  if (__DEV__) {
    if (Platform.OS === 'android') {
      const url = 'http://172.16.5.128:5000';
      console.log('🌐 API Connection (Android):', url);
      return url;
    }
    const url = 'http://localhost:5000';
    console.log('🌐 API Connection (iOS/Web):', url);
    return url;
  }
  // En production, utiliser une variable d'environnement ou une constante
  const url = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:5000';
  console.log('🌐 API Connection (Production):', url);
  return url;
};

export const API_BASE_URL = getBaseUrl();

