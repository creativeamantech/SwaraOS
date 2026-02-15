
import PanchangService from '../services/PanchangService.js';

class PanchangController {
  async getPanchang(req, res) {
    try {
      const { lat, lon, date } = req.query;

      if (!lat || !lon) {
        return res.status(400).json({ error: 'Latitude and Longitude are required' });
      }

      const queryDate = date ? new Date(date) : new Date();

      const result = await PanchangService.calculatePanchang(
        queryDate,
        parseFloat(lat),
        parseFloat(lon)
      );

      // Add planetary details
      const planets = await PanchangService.getPlanetaryDetails(queryDate);
      result.planets = planets;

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
