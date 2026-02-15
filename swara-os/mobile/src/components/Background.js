
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients } from '../theme/colors';

export const Background = ({ children, style }) => (
  <View style={styles.container}>
    <LinearGradient
      colors={gradients.dawn}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.gradient}
    />
    <View style={styles.content}>
      {children}
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.15, // Subtle background effect
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  }
});
