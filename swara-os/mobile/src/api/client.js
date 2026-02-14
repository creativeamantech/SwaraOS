
import axios from 'axios';
import { API_URL } from '../config';

const client = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

export const getPanchang = async (lat, lon, date) => {
  try {
    const response = await client.get('/panchang', {
      params: { lat, lon, date },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching Panchang:', error);
    throw error;
  }
};

export const getTransitions = async (date) => {
    try {
        const response = await client.get('/transitions', {
            params: { date }
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching transitions:', error);
        throw error;
    }
}

export default client;
