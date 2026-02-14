
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';

const BreathingTracker = () => {
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState('Idle'); // Inhale, Hold, Exhale
  const [timer, setTimer] = useState(0);
  const [scale] = useState(new Animated.Value(1));

  // 4-7-8 Breathing or 4-4-4
  const INHALE_TIME = 4;
  const HOLD_TIME = 7;
  const EXHALE_TIME = 8;

  useEffect(() => {
    let interval = null;

    if (isActive) {
      interval = setInterval(() => {
        setTimer((t) => t + 1);
      }, 1000);
    } else {
      clearInterval(interval);
      setTimer(0);
      setPhase('Idle');
      Animated.timing(scale, { toValue: 1, duration: 500, useNativeDriver: true }).start();
    }

    return () => clearInterval(interval);
  }, [isActive]);

  useEffect(() => {
    if (!isActive) return;

    // Logic for phases
    // This is a simplified loop logic
    const totalCycle = INHALE_TIME + HOLD_TIME + EXHALE_TIME;
    const currentCycleTime = timer % totalCycle;

    if (currentCycleTime < INHALE_TIME) {
      if (phase !== 'Inhale') {
        setPhase('Inhale');
        Animated.timing(scale, { toValue: 1.5, duration: INHALE_TIME * 1000, useNativeDriver: true }).start();
      }
    } else if (currentCycleTime < INHALE_TIME + HOLD_TIME) {
      if (phase !== 'Hold') {
        setPhase('Hold');
      }
    } else {
      if (phase !== 'Exhale') {
        setPhase('Exhale');
        Animated.timing(scale, { toValue: 1, duration: EXHALE_TIME * 1000, useNativeDriver: true }).start();
      }
    }
  }, [timer, isActive]);

  const toggleSession = () => {
    setIsActive(!isActive);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Swara Yoga - Prana Flow</Text>

      <View style={styles.visualizerContainer}>
        <Animated.View style={[styles.circle, { transform: [{ scale }] }]}>
          <Text style={styles.phaseText}>{phase}</Text>
        </Animated.View>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.infoText}>Inhale: {INHALE_TIME}s | Hold: {HOLD_TIME}s | Exhale: {EXHALE_TIME}s</Text>
        <Text style={styles.timerText}>Session Time: {timer}s</Text>
      </View>

      <TouchableOpacity
        style={[styles.button, isActive ? styles.stopButton : styles.startButton]}
        onPress={toggleSession}
      >
        <Text style={styles.buttonText}>{isActive ? 'Stop' : 'Start'}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 40,
    color: '#333',
  },
  visualizerContainer: {
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
  },
  circle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#FF9933',
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.8,
  },
  phaseText: {
    fontSize: 32,
    color: 'white',
    fontWeight: 'bold',
  },
  infoContainer: {
    marginBottom: 40,
    alignItems: 'center',
  },
  infoText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 10,
  },
  timerText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  button: {
    width: 200,
    padding: 16,
    borderRadius: 30,
    alignItems: 'center',
  },
  startButton: {
    backgroundColor: '#4CAF50',
  },
  stopButton: {
    backgroundColor: '#F44336',
  },
  buttonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
});

export default BreathingTracker;
