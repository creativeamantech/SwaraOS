
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { clearCache } from '../middleware/cache.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CONFIG_PATH = path.resolve(__dirname, '../../data/content_config.json');

// Ensure data directory exists
if (!fs.existsSync(path.dirname(CONFIG_PATH))) {
  fs.mkdirSync(path.dirname(CONFIG_PATH), { recursive: true });
}

// Default settings
let config = {
  enablePanchang: true,
  enableSwara: true,
  enablePlanets: true,
  enableTransitions: true
};

// Load existing config
if (fs.existsSync(CONFIG_PATH)) {
  try {
    const data = fs.readFileSync(CONFIG_PATH, 'utf8');
    config = { ...config, ...JSON.parse(data) };
  } catch (err) {
    console.error('Failed to load content config:', err);
  }
} else {
    // Write defaults
    try {
        fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
    } catch (err) {
        console.error('Failed to write default config:', err);
    }
}

class AdminController {

  constructor() {
    this.getFeatureConfig = this.getFeatureConfig.bind(this);
  }

  getConfig(req, res) {
    res.json(config);
  }

  updateConfig(req, res) {
    const updates = req.body;

    // Only allow specific keys
    const allowedKeys = ['enablePanchang', 'enableSwara', 'enablePlanets', 'enableTransitions'];

    let changed = false;
    allowedKeys.forEach(key => {
      if (updates.hasOwnProperty(key)) {
        config[key] = !!updates[key]; // Force boolean
        changed = true;
      }
    });

    if (changed) {
      try {
        fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
        clearCache(); // Clear cache on config change
      } catch (err) {
        return res.status(500).json({ error: 'Failed to save configuration' });
      }
    }

    res.json({ message: 'Configuration updated', config });
  }

  // Helper for internal use (controllers)
  getFeatureConfig() {
      return config;
  }
}

export default new AdminController();
