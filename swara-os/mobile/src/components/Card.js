
import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { colors } from '../theme/colors';

export const Card = ({ children, title, icon }) => (
  <View style={styles.card}>
    {(title || icon) && (
      <View style={styles.header}>
        {icon && <View style={styles.iconContainer}>{icon}</View>}
        {title && <Text style={styles.title}>{title}</Text>}
      </View>
    )}
    <View style={styles.content}>
      {children}
    </View>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    elevation: 3, // Android shadow
    shadowColor: '#000', // iOS shadow
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#FFF3E0',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#FFF3E0',
    paddingBottom: 8,
  },
  iconContainer: {
    marginRight: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.secondary,
    fontFamily: 'sans-serif-medium', // Adjust based on available fonts
  },
  content: {
    paddingHorizontal: 4,
  }
});
