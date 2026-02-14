
import express from 'express';
import PanchangController from '../controllers/PanchangController.js';

const router = express.Router();

router.get('/panchang', PanchangController.getPanchang);
router.get('/transitions', PanchangController.getTransitions);

export default router;
