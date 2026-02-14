
import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import moment from 'moment';

const PanchangScreen = ({ route }) => {
  const { panchang } = route.params;

  if (!panchang) {
    return (
      <View style={styles.container}>
        <Text>No Data</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Detailed Panchang</Text>

      <View style={styles.card}>
        <Text style={styles.sectionHeader}>Basic Elements</Text>
        <DetailRow label="Tithi" value={`${panchang.tithi.index} (${Math.round(panchang.tithi.fraction * 100)}%)`} />
        <DetailRow label="Nakshatra" value={`${panchang.nakshatra.index} (${Math.round(panchang.nakshatra.fraction * 100)}%)`} />
        <DetailRow label="Yoga" value={`${panchang.yoga.index} (${Math.round(panchang.yoga.fraction * 100)}%)`} />
        <DetailRow label="Karana" value={`${panchang.karana.index} (${Math.round(panchang.karana.fraction * 100)}%)`} />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionHeader}>Sun & Moon</Text>
        <DetailRow label="Sunrise" value={moment(panchang.sunrise).format('HH:mm:ss')} />
        <DetailRow label="Sunset" value={moment(panchang.sunset).format('HH:mm:ss')} />
        <DetailRow label="Sun Longitude" value={panchang.sun.longitude.toFixed(4)} />
        <DetailRow label="Moon Longitude" value={panchang.moon.longitude.toFixed(4)} />
        <DetailRow label="Ayanamsa" value={panchang.ayanamsa.toFixed(4)} />
      </View>

    </ScrollView>
  );
};

const DetailRow = ({ label, value }) => (
  <View style={styles.row}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#F5F5F5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  card: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    elevation: 2,
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#FF9933',
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
    paddingBottom: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  label: {
    fontSize: 16,
    color: '#555',
  },
  value: {
    fontSize: 16,
    fontWeight: '500',
    color: '#222',
  },
});

export default PanchangScreen;
