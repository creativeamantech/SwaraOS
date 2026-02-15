
import React, { useEffect, useState } from 'react';
import { View, Text, Button, StyleSheet, Image } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Background } from '../components/Background';
import { Card } from '../components/Card';
import { colors } from '../theme/colors';
import { API_URL } from '../config';

WebBrowser.maybeCompleteAuthSession();

const LoginScreen = ({ navigation }) => {
  // Config for Google Auth
  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId: 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com', // Replace with valid ID or use proxy
    // For Expo Go, we often use proxy or specific redirects.
    // This is a placeholder for the actual implementation details which require GCP setup.
  });

  const [userInfo, setUserInfo] = useState(null);

  useEffect(() => {
    if (response?.type === 'success') {
      const { authentication } = response;
      fetchUserInfo(authentication.accessToken);
    }
  }, [response]);

  const fetchUserInfo = async (token) => {
    try {
      const res = await fetch('https://www.googleapis.com/userinfo/v2/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const user = await res.json();
      setUserInfo(user);

      // Authenticate with Backend
      await backendLogin(user);
    } catch (error) {
      console.error(error);
    }
  };

  const backendLogin = async (googleUser) => {
      try {
          const res = await fetch(`${API_URL}/auth/google`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                  email: googleUser.email,
                  id: googleUser.id,
                  name: googleUser.name,
                  photo: googleUser.picture
              })
          });
          const data = await res.json();
          if (data.token) {
              await AsyncStorage.setItem('userToken', data.token);
              await AsyncStorage.setItem('userData', JSON.stringify(data.user));
              navigation.replace('Home');
          }
      } catch (error) {
          console.error('Backend Login Failed', error);
      }
  };

  return (
    <Background>
      <View style={styles.container}>
        <Card title="Welcome to SwaraOS">
            <Text style={styles.text}>Align your breath with the cosmic rhythm.</Text>
            <View style={styles.buttonContainer}>
                <Button
                    title="Sign in with Google"
                    disabled={!request}
                    onPress={() => {
                        promptAsync();
                    }}
                    color={colors.secondary}
                />
            </View>
            <View style={styles.guestContainer}>
                <Button
                    title="Continue as Guest"
                    onPress={() => navigation.replace('Home')}
                    color={colors.primary}
                />
            </View>
        </Card>
      </View>
    </Background>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  text: {
      marginBottom: 20,
      textAlign: 'center',
      fontSize: 16,
      color: colors.text
  },
  buttonContainer: {
      marginVertical: 10,
  },
  guestContainer: {
      marginTop: 20
  }
});

export default LoginScreen;
