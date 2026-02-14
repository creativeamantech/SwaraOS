
import React, { useContext } from 'react';
import { View, Text, StyleSheet, FlatList, Switch, TouchableOpacity } from 'react-native';
import { ReminderContext } from '../context/ReminderContext';
import { useNavigation } from '@react-navigation/native';

const RemindersScreen = () => {
  const { reminders, toggleReminder, deleteReminder } = useContext(ReminderContext);
  const navigation = useNavigation();

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.header}>
          <Text style={styles.category}>{item.category}</Text>
          <Switch
            value={item.enabled}
            onValueChange={() => toggleReminder(item.id)}
            trackColor={{ false: "#767577", true: "#FFCC80" }}
            thumbColor={item.enabled ? "#FF9933" : "#f4f3f4"}
          />
      </View>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.detail}>
          Trigger: {item.triggerType} {item.triggerValue}
      </Text>
      <Text style={styles.sound}>Sound: {item.soundName}</Text>

      <TouchableOpacity onPress={() => deleteReminder(item.id)}>
          <Text style={styles.delete}>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={reminders}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        ListEmptyComponent={<Text style={styles.empty}>No reminders set. Add one!</Text>}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddReminder')}
      >
          <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#FFF8E1'
  },
  card: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9933'
  },
  header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 5
  },
  category: {
      fontSize: 12,
      color: '#8D6E63',
      textTransform: 'uppercase',
      fontWeight: 'bold'
  },
  title: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#333'
  },
  detail: {
      marginTop: 4,
      color: '#666'
  },
  sound: {
      fontSize: 12,
      color: '#999',
      marginTop: 2
  },
  delete: {
      marginTop: 10,
      color: 'red',
      fontSize: 12,
      textAlign: 'right'
  },
  empty: {
      textAlign: 'center',
      marginTop: 50,
      color: '#999',
      fontSize: 16
  },
  fab: {
      position: 'absolute',
      right: 20,
      bottom: 30,
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: '#D84315',
      justifyContent: 'center',
      alignItems: 'center',
      elevation: 5
  },
  fabText: {
      color: 'white',
      fontSize: 30,
      marginTop: -4
  }
});

export default RemindersScreen;
