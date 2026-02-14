
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { getTransitions } from '../api/client';
import moment from 'moment';

const TransitionsScreen = () => {
  const [transitions, setTransitions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTransitions = async () => {
      try {
        const data = await getTransitions(new Date().toISOString());
        setTransitions(data.transitions);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchTransitions();
  }, []);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF9933" />
      </View>
    );
  }

  const renderItem = ({ item }) => (
    <View style={styles.item}>
      <Text style={styles.planet}>{item.planet}</Text>
      <Text style={styles.detail}>
        Moves to Rashi {item.toRashi + 1}
      </Text>
      <Text style={styles.time}>
        {moment(item.time).format('MMM D, YYYY h:mm A')}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Upcoming Planetary Transits</Text>
      {transitions.length === 0 ? (
        <Text style={styles.empty}>No transitions calculated for next 30 days.</Text>
      ) : (
        <FlatList
          data={transitions}
          renderItem={renderItem}
          keyExtractor={(item, index) => index.toString()}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#FFF8E1', // Light warm background
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#D84315',
    marginBottom: 20,
  },
  item: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderLeftWidth: 5,
    borderLeftColor: '#FF9933',
    elevation: 2,
  },
  planet: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  detail: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  time: {
    fontSize: 14,
    color: '#999',
    marginTop: 5,
    fontStyle: 'italic',
  },
  empty: {
      fontSize: 16,
      color: '#666',
      textAlign: 'center',
      marginTop: 50
  }
});

export default TransitionsScreen;
