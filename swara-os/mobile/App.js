
import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { LocationProvider } from './src/context/LocationContext';
import HomeScreen from './src/screens/HomeScreen';
import PanchangScreen from './src/screens/PanchangScreen';
import BreathingTracker from './src/screens/BreathingTracker';
import TransitionsScreen from './src/screens/TransitionsScreen';
import ErrorBoundary from './src/components/ErrorBoundary';
import { SafeAreaProvider } from 'react-native-safe-area-context';

const Stack = createStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
     <ErrorBoundary>
      <LocationProvider>
        <NavigationContainer>
          <Stack.Navigator
            screenOptions={{
              headerStyle: {
                backgroundColor: '#FF9933', // Saffron
              },
              headerTintColor: '#fff',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
            }}
          >
            <Stack.Screen
              name="Home"
              component={HomeScreen}
              options={{ title: 'SwaraOS Dashboard' }}
            />
            <Stack.Screen
              name="PanchangDetail"
              component={PanchangScreen}
              options={{ title: 'Detailed Panchang' }}
            />
            <Stack.Screen
              name="BreathingTracker"
              component={BreathingTracker}
              options={{ title: 'Swara Yoga Tools' }}
            />
            <Stack.Screen
              name="Transitions"
              component={TransitionsScreen}
              options={{ title: 'Planetary Transits' }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </LocationProvider>
     </ErrorBoundary>
    </SafeAreaProvider>
  );
}
