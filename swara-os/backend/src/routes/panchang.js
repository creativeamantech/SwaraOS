
import express from 'express';
import PanchangController from '../controllers/PanchangController.js';

const router = express.Router();

router.get('/', PanchangController.getPanchang);

export default router;
