
import React, { createContext, useState, useEffect } from 'react';
import * as Location from 'expo-location';

export const LocationContext = createContext();

export const LocationProvider = ({ children }) => {
  const [location, setLocation] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [loading, setLoading] = useState(true);

  // Default to New Delhi if permission denied or error
  const defaultLocation = {
    latitude: 28.6139,
    longitude: 77.2090,
  };

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied');
        setLocation(defaultLocation);
        setLoading(false);
        return;
      }

      try {
        let loc = await Location.getCurrentPositionAsync({});
        setLocation(loc.coords);
      } catch (error) {
        console.error('Error getting location:', error);
        setErrorMsg('Error getting location');
        setLocation(defaultLocation);
      }
      setLoading(false);
    })();
  }, []);

  return (
    <LocationContext.Provider value={{ location: location || defaultLocation, errorMsg, loading }}>
      {children}
    </LocationContext.Provider>
  );
};
