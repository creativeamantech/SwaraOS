
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const getApiUrl = () => {
  if (Platform.OS === 'web') {
    return 'http://localhost:3001/api/v1'; // Backend running on port 3001 for preview
  }

  const localhost = 'http://10.0.2.2:3000/api/v1'; // Default for Android Emulator

  if (!Constants.expoConfig?.hostUri) {
    return localhost;
  }

  // Extract IP from Expo host URI (for LAN testing)
  const { hostUri } = Constants.expoConfig;
  const ip = hostUri.split(':')[0];
  return `http://${ip}:3000/api/v1`;
};

export const API_URL = getApiUrl();
