
import React, { useContext, useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Switch, Button, Alert } from 'react-native';
import { ReminderContext } from '../context/ReminderContext';
import { useNavigation } from '@react-navigation/native';
import * as DocumentPicker from 'expo-document-picker';

const AddReminderScreen = () => {
  const { addReminder, categories, addCategory } = useContext(ReminderContext);
  const navigation = useNavigation();

  const [title, setTitle] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(categories[0]);
  const [newCategory, setNewCategory] = useState('');
  const [triggerType, setTriggerType] = useState('Tithi');
  const [triggerValue, setTriggerValue] = useState('');
  const [soundFile, setSoundFile] = useState(null);

  const handleSave = async () => {
    if (!title || !triggerValue) {
      Alert.alert('Validation Error', "Please fill required fields");
      return;
    }

    let finalCategory = selectedCategory;
    if (newCategory) {
        await addCategory(newCategory);
        finalCategory = newCategory;
    }

    await addReminder({
      title,
      category: finalCategory,
      triggerType,
      triggerValue: parseInt(triggerValue),
      soundUri: soundFile ? soundFile.uri : null,
      soundName: soundFile ? soundFile.name : 'Default'
    });

    navigation.goBack();
  };

  const pickDocument = async () => {
    try {
        const result = await DocumentPicker.getDocumentAsync({
            type: 'audio/*',
            copyToCacheDirectory: true
        });

        if (!result.canceled) {
            setSoundFile(result.assets[0]);
        }
    } catch (err) {
        console.error(err);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.label}>Reminder Title</Text>
      <TextInput
        style={styles.input}
        value={title}
        onChangeText={setTitle}
        placeholder="e.g. Ekadashi Fast"
      />

      <Text style={styles.label}>Category</Text>
      <View style={styles.chipsContainer}>
        {categories.map(cat => (
            <TouchableOpacity
                key={cat}
                style={[styles.chip, selectedCategory === cat && styles.selectedChip]}
                onPress={() => { setSelectedCategory(cat); setNewCategory(''); }}
            >
                <Text style={[styles.chipText, selectedCategory === cat && styles.selectedChipText]}>{cat}</Text>
            </TouchableOpacity>
        ))}
      </View>
      <TextInput
        style={styles.input}
        value={newCategory}
        onChangeText={(text) => { setNewCategory(text); if(text) setSelectedCategory(''); }}
        placeholder="Or type new category..."
      />

      <Text style={styles.label}>Trigger Condition</Text>
      <View style={styles.row}>
          {['Tithi', 'Nakshatra'].map(type => (
              <TouchableOpacity
                key={type}
                style={[styles.radio, triggerType === type && styles.selectedRadio]}
                onPress={() => setTriggerType(type)}
              >
                  <Text style={triggerType === type ? styles.selectedRadioText : styles.radioText}>{type}</Text>
              </TouchableOpacity>
          ))}
      </View>

      <Text style={styles.label}>Value (Index 1-30)</Text>
      <TextInput
        style={styles.input}
        value={triggerValue}
        onChangeText={setTriggerValue}
        keyboardType="numeric"
        placeholder={triggerType === 'Tithi' ? "1-30" : "1-27"}
      />

      <Text style={styles.label}>Custom Tune</Text>
      <View style={styles.row}>
          <Text style={styles.fileText}>{soundFile ? soundFile.name : 'Default System Sound'}</Text>
          <Button title="Pick File" onPress={pickDocument} />
      </View>

      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Save Reminder</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#FFF8E1'
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D84315',
    marginTop: 15,
    marginBottom: 5
  },
  input: {
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FFE0B2',
    fontSize: 16
  },
  chipsContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginBottom: 10
  },
  chip: {
      backgroundColor: '#FFE0B2',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      marginRight: 8,
      marginBottom: 8
  },
  selectedChip: {
      backgroundColor: '#FF9933'
  },
  chipText: {
      color: '#5D4037'
  },
  selectedChipText: {
      color: 'white',
      fontWeight: 'bold'
  },
  row: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 10
  },
  radio: {
      padding: 10,
      borderWidth: 1,
      borderColor: '#FF9933',
      borderRadius: 8,
      marginRight: 10,
      minWidth: 80,
      alignItems: 'center'
  },
  selectedRadio: {
      backgroundColor: '#FF9933'
  },
  radioText: {
      color: '#FF9933',
      fontWeight: 'bold'
  },
  selectedRadioText: {
      color: 'white',
      fontWeight: 'bold'
  },
  fileText: {
      flex: 1,
      color: '#666'
  },
  saveButton: {
      backgroundColor: '#D84315',
      padding: 15,
      borderRadius: 8,
      alignItems: 'center',
      marginTop: 30,
      marginBottom: 50
  },
  saveButtonText: {
      color: 'white',
      fontSize: 18,
      fontWeight: 'bold'
  }
});

export default AddReminderScreen;
