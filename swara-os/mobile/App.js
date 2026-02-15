
import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { LocationProvider } from './src/context/LocationContext';
import HomeScreen from './src/screens/HomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import PanchangScreen from './src/screens/PanchangScreen';
import BreathingTracker from './src/screens/BreathingTracker';
import TransitionsScreen from './src/screens/TransitionsScreen';
import RemindersScreen from './src/screens/RemindersScreen';
import AddReminderScreen from './src/screens/AddReminderScreen';
import ErrorBoundary from './src/components/ErrorBoundary';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ReminderProvider } from './src/context/ReminderContext';

const Stack = createStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
     <ErrorBoundary>
      <LocationProvider>
       <ReminderProvider>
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
              name="Login"
              component={LoginScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Home"
              component={HomeScreen}
              options={{ title: 'SwaraOS Dashboard', headerLeft: null }}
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
            <Stack.Screen
              name="Reminders"
              component={RemindersScreen}
              options={{ title: 'My Reminders' }}
            />
            <Stack.Screen
              name="AddReminder"
              component={AddReminderScreen}
              options={{ title: 'Set Reminder' }}
            />
          </Stack.Navigator>
        </NavigationContainer>
       </ReminderProvider>
      </LocationProvider>
     </ErrorBoundary>
    </SafeAreaProvider>
  );
}
