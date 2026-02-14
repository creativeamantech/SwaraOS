
import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import NotificationManager from '../services/NotificationManager';

export const ReminderContext = createContext();

export const ReminderProvider = ({ children }) => {
  const [reminders, setReminders] = useState([]);
  const [categories, setCategories] = useState(['General', 'Fasting', 'Puja', 'Meditation']);

  useEffect(() => {
    loadReminders();
    NotificationManager.registerForPushNotificationsAsync();
  }, []);

  const loadReminders = async () => {
    try {
      const storedReminders = await AsyncStorage.getItem('reminders');
      const storedCategories = await AsyncStorage.getItem('categories');

      if (storedReminders) setReminders(JSON.parse(storedReminders));
      if (storedCategories) setCategories(JSON.parse(storedCategories));
    } catch (e) {
      console.error("Failed to load reminders", e);
    }
  };

  const saveReminders = async (newReminders) => {
    try {
      await AsyncStorage.setItem('reminders', JSON.stringify(newReminders));
      setReminders(newReminders);
    } catch (e) {
      console.error("Failed to save reminders", e);
    }
  };

  const addReminder = async (reminder) => {
    const newReminder = {
      ...reminder,
      id: Crypto.randomUUID(),
      enabled: true,
      createdAt: new Date().toISOString()
    };
    const updatedList = [...reminders, newReminder];
    await saveReminders(updatedList);
  };

  const deleteReminder = async (id) => {
    const updatedList = reminders.filter(r => r.id !== id);
    await saveReminders(updatedList);
  };

  const toggleReminder = async (id) => {
    const updatedList = reminders.map(r =>
      r.id === id ? { ...r, enabled: !r.enabled } : r
    );
    await saveReminders(updatedList);
  };

  const addCategory = async (category) => {
    if (!categories.includes(category)) {
      const newCategories = [...categories, category];
      setCategories(newCategories);
      await AsyncStorage.setItem('categories', JSON.stringify(newCategories));
    }
  };

  return (
    <ReminderContext.Provider value={{
      reminders,
      categories,
      addReminder,
      deleteReminder,
      toggleReminder,
      addCategory
    }}>
      {children}
    </ReminderContext.Provider>
  );
};
