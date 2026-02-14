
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

      res.json(result);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }
}

export default new PanchangController();
