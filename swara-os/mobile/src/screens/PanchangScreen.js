
import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import moment from 'moment';
import { Background } from '../components/Background';
import { Card } from '../components/Card';
import { colors } from '../theme/colors';
import { Sun, Moon, Wind, Clock, Compass, Activity, Calendar } from 'lucide-react-native';

const PanchangScreen = ({ route }) => {
  const { panchang } = route.params;

  if (!panchang) {
    return (
      <Background>
        <Text style={styles.errorText}>No Data Available</Text>
      </Background>
    );
  }

  const renderPlanet = (planet) => (
      <View style={styles.planetRow} key={planet.name}>
          <Text style={styles.planetName}>{planet.name}</Text>
          <View style={styles.planetDetails}>
              <Text style={styles.planetInfo}>{Math.floor(planet.longitude / 30) + 1} Rashi</Text>
              <Text style={styles.planetInfo}>{planet.longitude.toFixed(2)}°</Text>
              {planet.isRetrograde && <Text style={styles.retrogradeBadge}>Rx</Text>}
          </View>
      </View>
  );

  return (
    <Background>
      <ScrollView contentContainerStyle={styles.scrollContent}>

        {/* Header Section */}
        <View style={styles.headerContainer}>
          <Text style={styles.mainTitle}>Vedic Calendar</Text>
          <Text style={styles.subtitle}>{moment().format('dddd, MMMM Do YYYY')}</Text>
        </View>

        {/* Swara Yoga (Breath) - Highlighted */}
        <Card title="Swara Yoga (Breath Flow)" icon={<Wind size={24} color={colors.primary} />}>
            <View style={styles.swaraContainer}>
                <View style={styles.swaraItem}>
                    <Sun size={20} color={colors.accent} />
                    <Text style={styles.swaraLabel}>Sunrise</Text>
                    <Text style={styles.swaraValue}>{panchang.swara?.sunrise || '-'}</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.swaraItem}>
                    <Moon size={20} color={colors.secondary} />
                    <Text style={styles.swaraLabel}>Sunset</Text>
                    <Text style={styles.swaraValue}>{panchang.swara?.sunset || '-'}</Text>
                </View>
            </View>
        </Card>

        {/* Panchang Elements */}
        <Card title="Time Qualities (Panchang)" icon={<Calendar size={24} color={colors.secondary} />}>
            <DetailRow
                label="Tithi"
                value={`${panchang.tithi.index}`}
                subValue={`Ends ${moment(panchang.tithi.endTime).format('h:mm A')}`}
            />
            <DetailRow
                label="Nakshatra"
                value={`${panchang.nakshatra.name} (${panchang.nakshatra.index})`}
                subValue={`Ends ${moment(panchang.nakshatra.endTime).format('h:mm A')}`}
            />
            <DetailRow
                label="Ruling Element"
                value={panchang.nakshatra.element || '-'}
                icon={<Activity size={16} color={colors.text} />}
            />
            <DetailRow
                label="Moon Nadi"
                value={panchang.nakshatra.nadi || '-'}
                icon={<Compass size={16} color={colors.text} />}
            />
            <DetailRow label="Yoga" value={`${panchang.yoga.index}`} />
            <DetailRow label="Karana" value={`${panchang.karana.index}`} />
        </Card>

        {/* Sun & Moon Details */}
        <Card title="Solar & Lunar Cycle" icon={<Clock size={24} color={colors.text} />}>
            <DetailRow label="Sunrise" value={moment(panchang.sunrise).format('HH:mm:ss')} />
            <DetailRow label="Sunset" value={moment(panchang.sunset).format('HH:mm:ss')} />
            <DetailRow label="Ayanamsa" value={panchang.ayanamsa.toFixed(4)} />
        </Card>

        {/* Planetary Positions */}
        <Card title="Planetary Alignment" icon={<Compass size={24} color={colors.secondary} />}>
            <View style={styles.planetGrid}>
                {panchang.planets && panchang.planets.map(renderPlanet)}
            </View>
        </Card>

      </ScrollView>
    </Background>
  );
};

const DetailRow = ({ label, value, subValue, icon }) => (
  <View style={styles.row}>
    <View style={styles.labelContainer}>
        {icon && <View style={styles.rowIcon}>{icon}</View>}
        <Text style={styles.label}>{label}</Text>
    </View>
    <View style={styles.valueContainer}>
        <Text style={styles.value}>{value}</Text>
        {subValue && <Text style={styles.subValue}>{subValue}</Text>}
    </View>
  </View>
);

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 40,
  },
  headerContainer: {
    marginBottom: 20,
    alignItems: 'center',
  },
  mainTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.secondary,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: colors.text,
    opacity: 0.8,
  },
  errorText: {
    fontSize: 18,
    color: colors.error,
    textAlign: 'center',
    marginTop: 50,
  },
  swaraContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 10,
  },
  swaraItem: {
    alignItems: 'center',
    flex: 1,
  },
  divider: {
    width: 1,
    height: '80%',
    backgroundColor: '#EEE',
  },
  swaraLabel: {
    fontSize: 14,
    color: '#888',
    marginTop: 4,
  },
  swaraValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.secondary,
    marginTop: 2,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowIcon: {
    marginRight: 8,
  },
  label: {
    fontSize: 16,
    color: '#555',
  },
  valueContainer: {
    alignItems: 'flex-end',
  },
  value: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  subValue: {
    fontSize: 12,
    color: '#999',
  },
  planetGrid: {
      marginTop: 5,
  },
  planetRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: '#F9F9F9'
  },
  planetName: {
      fontSize: 15,
      fontWeight: '500',
      color: '#444'
  },
  planetDetails: {
      flexDirection: 'row',
      alignItems: 'center'
  },
  planetInfo: {
      marginLeft: 10,
      fontSize: 14,
      color: '#777'
  },
  retrogradeBadge: {
      marginLeft: 6,
      color: colors.error,
      fontWeight: 'bold',
      fontSize: 10,
      borderWidth: 1,
      borderColor: colors.error,
      borderRadius: 4,
      paddingHorizontal: 4
  }
});

export default PanchangScreen;
