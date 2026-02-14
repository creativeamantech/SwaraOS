
import Constants from 'expo-constants';

const getApiUrl = () => {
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
