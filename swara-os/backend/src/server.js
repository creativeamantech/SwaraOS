
import express from 'express';
import cors from 'cors';
import panchangRoutes from './routes/panchang.js';
import PanchangService from './services/PanchangService.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Initialize Panchang Service on startup
PanchangService.init().then(() => {
  console.log('Swiss Ephemeris Initialized');
}).catch(err => {
  console.error('Failed to initialize Swiss Ephemeris', err);
});

app.use('/api/v1/panchang', panchangRoutes);

app.get('/health', (req, res) => {
  res.send('OK');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
