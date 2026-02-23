
import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, ActivityIndicator, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import moment from 'moment';
import { LocationContext } from '../context/LocationContext';
import { ReminderContext } from '../context/ReminderContext';
import { getPanchang } from '../api/client';
import NotificationManager from '../services/NotificationManager';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

const HomeScreen = () => {
  const { location, loading: locationLoading } = useContext(LocationContext);
  const { reminders } = useContext(ReminderContext);
  const [panchang, setPanchang] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [countdown, setCountdown] = useState('');
  const navigation = useNavigation();

  const fetchPanchang = async () => {
    if (!location) return;
    setLoading(true);
    try {
      const date = new Date().toISOString();
      const data = await getPanchang(location.latitude, location.longitude, date);
      setPanchang(data);
      checkReminders(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const checkReminders = async (data) => {
      if (!data || !reminders) return;

      for (const reminder of reminders) {
          if (!reminder.enabled) continue;

          let triggered = false;
          let instanceId = null;

          if (reminder.triggerType === 'Tithi' && data.tithi.index === reminder.triggerValue) {
              triggered = true;
              // Unique instance identified by index and its end time
              const endTimeStr = data.tithi.endTime ? new Date(data.tithi.endTime).getTime() : 'ongoing';
              instanceId = `tithi_${data.tithi.index}_${endTimeStr}`;
          } else if (reminder.triggerType === 'Nakshatra' && data.nakshatra.index === reminder.triggerValue) {
              triggered = true;
              const endTimeStr = data.nakshatra.endTime ? new Date(data.nakshatra.endTime).getTime() : 'ongoing';
              instanceId = `nakshatra_${data.nakshatra.index}_${endTimeStr}`;
          }

          if (triggered && instanceId) {
              try {
                  const storageKey = `lastNotified_${reminder.id}`;
                  const lastNotified = await AsyncStorage.getItem(storageKey);

                  if (lastNotified === instanceId) {
                      // Already notified for this specific instance
                      continue;
                  }

                  await NotificationManager.scheduleNotification(
                      reminder.title,
                      `Event ${reminder.triggerType} ${reminder.triggerValue} is active!`,
                      null, // Trigger immediately
                      reminder.soundUri
                  );

                  // Mark as notified for this instance
                  await AsyncStorage.setItem(storageKey, instanceId);
              } catch (error) {
                  console.error('Error checking duplicate notifications:', error);
              }
          }
      }
  };

  useEffect(() => {
    if (location) {
      fetchPanchang();
    }
  }, [location]);

  // Countdown timer logic
  useEffect(() => {
      let interval;
      if (panchang && panchang.tithi && panchang.tithi.endTime) {
          interval = setInterval(() => {
              const now = moment();
              const end = moment(panchang.tithi.endTime);
              const duration = moment.duration(end.diff(now));

              if (duration.asSeconds() <= 0) {
                  setCountdown('Ends now');
                  // Optionally refresh here
              } else {
                  setCountdown(`${duration.hours()}h ${duration.minutes()}m ${duration.seconds()}s`);
              }
          }, 1000);
      }
      return () => clearInterval(interval);
  }, [panchang]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPanchang();
  };

  if (locationLoading || (loading && !refreshing)) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF9933" />
        <Text style={styles.loadingText}>Aligning with the Cosmos...</Text>
      </View>
    );
  }

  // Helper to format time
  const formatTime = (isoString) => {
    if (!isoString) return '--:--';
    return moment(isoString).format('hh:mm A');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF9933']} />}
      >
        <View style={styles.header}>
          <Text style={styles.appName}>SwaraOS</Text>
          <Text style={styles.date}>{moment().format('dddd, D MMMM YYYY')}</Text>
          <Text style={styles.location}>
            {location.latitude.toFixed(2)}°N, {location.longitude.toFixed(2)}°E
          </Text>
        </View>

        {panchang && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Daily Panchang</Text>

            <View style={styles.highlightRow}>
              <View>
                  <Text style={styles.label}>Current Tithi</Text>
                  <Text style={styles.bigValue}>{panchang.tithi.index}</Text>
              </View>
              <View style={styles.countdownContainer}>
                  <Text style={styles.label}>Ends In</Text>
                  <Text style={styles.countdownValue}>{countdown}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.row}>
              <Text style={styles.label}>Nakshatra:</Text>
              <Text style={styles.value}>
                {panchang.nakshatra.index}
              </Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>Sunrise:</Text>
              <Text style={styles.value}>{formatTime(panchang.sunrise)}</Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>Sunset:</Text>
              <Text style={styles.value}>{formatTime(panchang.sunset)}</Text>
            </View>

            <TouchableOpacity
              style={styles.button}
              onPress={() => navigation.navigate('PanchangDetail', { panchang })}
            >
              <Text style={styles.buttonText}>View Details</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.card}>
            <Text style={styles.sectionTitle}>Cosmic Insights</Text>
            <TouchableOpacity
              style={styles.outlineButton}
              onPress={() => navigation.navigate('Transitions')}
            >
              <Text style={styles.outlineButtonText}>Upcoming Planetary Transits</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.outlineButton, { marginTop: 10, borderColor: '#D84315' }]}
              onPress={() => navigation.navigate('Reminders')}
            >
              <Text style={[styles.outlineButtonText, { color: '#D84315' }]}>Manage Reminders</Text>
            </TouchableOpacity>
        </View>

        <View style={styles.card}>
            <Text style={styles.sectionTitle}>Swara Yoga</Text>
            <Text style={styles.subtitle}>Manage your breath flow</Text>
            <TouchableOpacity
              style={styles.toolButton}
              onPress={() => navigation.navigate('BreathingTracker')}
            >
              <Text style={styles.toolButtonText}>Start Prana Flow</Text>
            </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8E1', // Vedic cream/warm white
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF8E1',
  },
  loadingText: {
      marginTop: 10,
      color: '#D84315',
      fontWeight: '600'
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    marginBottom: 20,
  },
  appName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#D84315', // Deep Saffron
  },
  date: {
    fontSize: 18,
    color: '#5D4037', // Brown
    marginTop: 5,
  },
  location: {
    fontSize: 14,
    color: '#8D6E63',
    marginTop: 2,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#FFE0B2'
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#E65100',
  },
  highlightRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 15
  },
  bigValue: {
      fontSize: 32,
      fontWeight: 'bold',
      color: '#333'
  },
  countdownContainer: {
      alignItems: 'flex-end'
  },
  countdownValue: {
      fontSize: 20,
      fontWeight: '600',
      color: '#D84315'
  },
  divider: {
      height: 1,
      backgroundColor: '#FFE0B2',
      marginBottom: 15
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  label: {
    fontSize: 16,
    color: '#795548',
  },
  value: {
    fontSize: 16,
    fontWeight: '500',
    color: '#3E2723',
  },
  button: {
    backgroundColor: '#FF9933',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  outlineButton: {
      borderWidth: 2,
      borderColor: '#FF9933',
      padding: 12,
      borderRadius: 8,
      alignItems: 'center'
  },
  outlineButtonText: {
      color: '#E65100',
      fontWeight: 'bold',
      fontSize: 16
  },
  subtitle: {
      fontSize: 14,
      color: '#666',
      marginBottom: 10
  },
  toolButton: {
      backgroundColor: '#43A047',
      padding: 12,
      borderRadius: 8,
      alignItems: 'center'
  },
  toolButtonText: {
      color: 'white',
      fontWeight: 'bold',
      fontSize: 16
  }
});

export default HomeScreen;
