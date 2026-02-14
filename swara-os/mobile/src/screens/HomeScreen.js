
import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, ActivityIndicator, TouchableOpacity } from 'react-native';
import moment from 'moment';
import { LocationContext } from '../context/LocationContext';
import { getPanchang } from '../api/client';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

const HomeScreen = () => {
  const { location, loading: locationLoading } = useContext(LocationContext);
  const [panchang, setPanchang] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();

  const fetchPanchang = async () => {
    if (!location) return;
    setLoading(true);
    try {
      const date = new Date().toISOString();
      const data = await getPanchang(location.latitude, location.longitude, date);
      setPanchang(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (location) {
      fetchPanchang();
    }
  }, [location]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPanchang();
  };

  if (locationLoading || (loading && !refreshing)) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF9933" />
        <Text>Loading Panchang...</Text>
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
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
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

            <View style={styles.row}>
              <Text style={styles.label}>Tithi:</Text>
              <Text style={styles.value}>
                {panchang.tithi.index} ({Math.round(panchang.tithi.fraction * 100)}%)
              </Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>Nakshatra:</Text>
              <Text style={styles.value}>
                {panchang.nakshatra.index} ({Math.round(panchang.nakshatra.fraction * 100)}%)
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
            <Text style={styles.sectionTitle}>Swara Yoga</Text>
            <Text style={styles.subtitle}>Manage your breath flow</Text>
            <TouchableOpacity
              style={styles.toolButton}
              onPress={() => navigation.navigate('BreathingTracker')}
            >
              <Text style={styles.toolButtonText}>Start Breathing Session</Text>
            </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    color: '#FF9933', // Saffron
  },
  date: {
    fontSize: 18,
    color: '#333',
    marginTop: 5,
  },
  location: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    elevation: 2, // Android shadow
    shadowColor: '#000', // iOS shadow
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  label: {
    fontSize: 16,
    color: '#555',
  },
  value: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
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
  subtitle: {
      fontSize: 14,
      color: '#666',
      marginBottom: 10
  },
  toolButton: {
      backgroundColor: '#4CAF50',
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
