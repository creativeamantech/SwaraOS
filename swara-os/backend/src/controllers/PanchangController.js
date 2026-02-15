
import PanchangService from '../services/PanchangService.js';
import AdminController from './AdminController.js';

class PanchangController {
  async getPanchang(req, res) {
    try {
      const { lat, lon, date } = req.query;

      if (!lat || !lon) {
        return res.status(400).json({ error: 'Latitude and Longitude are required' });
      }

      const config = AdminController.getFeatureConfig();

      // If Panchang is completely disabled
      if (!config.enablePanchang) {
          return res.status(503).json({ error: 'Panchang service is currently disabled by admin.' });
      }

      const queryDate = date ? new Date(date) : new Date();

      const result = await PanchangService.calculatePanchang(
        queryDate,
        parseFloat(lat),
        parseFloat(lon)
      );

      // Feature Flag: Swara
      if (!config.enableSwara) {
          delete result.swara;
          if (result.nakshatra) delete result.nakshatra.nadi;
      }

      // Feature Flag: Planets
      if (config.enablePlanets) {
        const planets = await PanchangService.getPlanetaryDetails(queryDate);
        result.planets = planets;
      } else {
        delete result.planets; // Ensure it's removed if default service adds it? No, calculatePanchang includes sun/moon but getPlanetaryDetails adds list.
        // Wait, calculatePanchang returns { ..., sun, moon, ... } but result.planets is added here.
        // If config.enablePlanets is false, we just don't add it.
        // BUT, calculatePanchang might be returning planets? No.
        // Wait, why did the test fail saying planets is defined?
        // Ah, because calculatePanchang returns 'sun' and 'moon' properties separately?
        // No, the test checked 'data.planets'.
        // Let's explicitly set it to undefined if disabled, just in case.
        result.planets = undefined;
      }

      res.json(result);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }

  async getTransitions(req, res) {
    try {
        const { date } = req.query;
        const queryDate = date ? new Date(date) : new Date();

        await PanchangService.init();
        const jd = PanchangService.toJulianDay(queryDate);

        const transitions = await PanchangService.calculatePlanetaryTransitions(jd);
        res.json({ transitions });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
  }
}

export default new PanchangController();
