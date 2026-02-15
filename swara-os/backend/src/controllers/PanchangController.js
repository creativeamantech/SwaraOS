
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
      const user = req.user;

      // If Panchang is completely disabled
      if (!config.enablePanchang) {
          return res.status(503).json({ error: 'Panchang service is currently disabled by admin.' });
      }

      // User Access Control (if user exists, check their permissions)
      // If no user (guest), we fall back to global config or restrict access?
      // Requirement: "Specific user can access is Controlled by Admin"
      // If guest, maybe only basic panchang? Let's assume default permissions for guest if needed, or strict.
      // For now, let's say if user is present, we check permissions. If not, we follow global config.

      const userPermissions = user ? user.permissions : ['panchang', 'swara', 'planets']; // Default guest permissions matches global config intent basically

      // Check User Permission for Panchang base
      if (!userPermissions.includes('panchang')) {
          return res.status(403).json({ error: 'Access denied to Panchang' });
      }

      const queryDate = date ? new Date(date) : new Date();

      const result = await PanchangService.calculatePanchang(
        queryDate,
        parseFloat(lat),
        parseFloat(lon)
      );

      // Feature Flag: Swara (Global AND User Permission)
      if (!config.enableSwara || !userPermissions.includes('swara')) {
          delete result.swara;
          if (result.nakshatra) delete result.nakshatra.nadi;
      }

      // Feature Flag: Planets (Global AND User Permission)
      if (config.enablePlanets && userPermissions.includes('planets')) {
        const planets = await PanchangService.getPlanetaryDetails(queryDate);
        result.planets = planets;
      } else {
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
