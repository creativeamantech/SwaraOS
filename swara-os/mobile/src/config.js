
import Constants from 'expo-constants';

/**
 * Dynamically determines the API URL based on the environment.
 * In production, it enforces HTTPS.
 * In development, it allows HTTP for local testing.
 */
const getApiUrl = () => {
  // Support EXPO_PUBLIC_ prefix for environment variables (standard in modern Expo)
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envUrl) {
    return envUrl;
  }

  // Determine if we are in development mode
  const isDev = typeof __DEV__ !== 'undefined' && __DEV__;

  if (isDev) {
    const localhost = 'http://10.0.2.2:3000/api/v1'; // Default for Android Emulator

    if (!Constants.expoConfig?.hostUri) {
      return localhost;
    }

    // Extract IP from Expo host URI (for LAN testing)
    const { hostUri } = Constants.expoConfig;
    const ip = hostUri.split(':')[0];

    // In development, HTTP is acceptable for local network communication
    return `http://${ip}:3000/api/v1`;
  }

  // In production, we MUST use HTTPS to protect user data and prevent MitM attacks.
  // This should ideally be overridden by EXPO_PUBLIC_API_URL during the build process.
  return 'https://api.swaraos.com/api/v1';
};

export const API_URL = getApiUrl();
