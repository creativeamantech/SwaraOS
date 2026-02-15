
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';

import config from './config/index.js';
import panchangRoutes from './routes/panchang.js';
import adminRoutes from './routes/admin.js';
import authRoutes from './routes/auth.js';
import PanchangService from './services/PanchangService.js';
import { cacheMiddleware } from './middleware/cache.js';
import { verifyToken } from './middleware/auth.js';

const app = express();

// Security Headers
app.use(helmet());

// Compression
app.use(compression());

// Logging
app.use(morgan('combined'));

// Rate Limiting
const limiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// CORS
app.use(cors());
app.use(express.json());

// Auth Middleware (Global)
app.use(verifyToken);

// Caching for GET requests
app.use(config.apiPrefix, cacheMiddleware);

// Initialize Panchang Service on startup
PanchangService.init().then(() => {
  console.log('Swiss Ephemeris Initialized');
}).catch(err => {
  console.error('Failed to initialize Swiss Ephemeris', err);
  process.exit(1); // Exit if critical service fails
});

app.use(config.apiPrefix, panchangRoutes);
app.use(config.apiPrefix + '/admin', adminRoutes);
app.use(config.apiPrefix + '/auth', authRoutes);

app.get('/health', (req, res) => {
  res.send('OK');
});

app.listen(config.port, () => {
  console.log(`Server running on port ${config.port} in ${config.nodeEnv} mode`);
});
