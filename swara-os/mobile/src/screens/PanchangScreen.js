
import React from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList } from 'react-native';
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

  const renderPlanet = (planet) => (
      <View style={styles.planetRow} key={planet.name}>
          <Text style={styles.planetName}>{planet.name}</Text>
          <View style={styles.planetDetails}>
              <Text style={styles.planetInfo}>Rashi: {Math.floor(planet.longitude / 30) + 1}</Text>
              <Text style={styles.planetInfo}>{planet.longitude.toFixed(2)}°</Text>
              {planet.isRetrograde && <Text style={styles.retrogradeBadge}>Rx</Text>}
          </View>
      </View>
  );

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Detailed Panchang</Text>

      <View style={styles.card}>
        <Text style={styles.sectionHeader}>Basic Elements</Text>
        <DetailRow label="Tithi" value={`${panchang.tithi.index}`} />
        <DetailRow label="Ends At" value={moment(panchang.tithi.endTime).format('h:mm A')} />
        <DetailRow label="Nakshatra" value={`${panchang.nakshatra.name} (${panchang.nakshatra.index})`} />
        <DetailRow label="Ruling Element" value={panchang.nakshatra.element || '-'} />
        <DetailRow label="Moon Nadi" value={panchang.nakshatra.nadi || '-'} />
        <DetailRow label="Ends At" value={moment(panchang.nakshatra.endTime).format('h:mm A')} />
        <DetailRow label="Yoga" value={`${panchang.yoga.index}`} />
        <DetailRow label="Karana" value={`${panchang.karana.index}`} />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionHeader}>Sun & Moon</Text>
        <DetailRow label="Sunrise" value={moment(panchang.sunrise).format('HH:mm:ss')} />
        <DetailRow label="Sunset" value={moment(panchang.sunset).format('HH:mm:ss')} />
        <DetailRow label="Ayanamsa" value={panchang.ayanamsa.toFixed(4)} />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionHeader}>Swara Yoga (Breath)</Text>
        <DetailRow label="Sunrise Flow" value={panchang.swara?.sunrise || '-'} />
        <DetailRow label="Sunset Flow" value={panchang.swara?.sunset || '-'} />
      </View>

      <View style={styles.card}>
          <Text style={styles.sectionHeader}>Planetary Positions</Text>
          {panchang.planets && panchang.planets.map(renderPlanet)}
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
    backgroundColor: '#FFF8E1',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#D84315',
  },
  card: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#FFE0B2'
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#E65100',
    borderBottomWidth: 1,
    borderBottomColor: '#FFE0B2',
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
    color: '#795548',
  },
  value: {
    fontSize: 16,
    fontWeight: '500',
    color: '#3E2723',
  },
  planetRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: '#EEE'
  },
  planetName: {
      fontSize: 16,
      fontWeight: 'bold',
      color: '#333'
  },
  planetDetails: {
      flexDirection: 'row',
      alignItems: 'center'
  },
  planetInfo: {
      marginLeft: 10,
      color: '#666'
  },
  retrogradeBadge: {
      marginLeft: 8,
      color: 'red',
      fontWeight: 'bold',
      fontSize: 12,
      borderWidth: 1,
      borderColor: 'red',
      borderRadius: 4,
      paddingHorizontal: 4
  }
});

export default PanchangScreen;
