
import express from 'express';
import AdminController from '../controllers/AdminController.js';
import { adminAuth } from '../middleware/adminAuth.js';

const router = express.Router();

router.use(adminAuth);

router.get('/config', AdminController.getConfig);
router.post('/config', AdminController.updateConfig);

export default router;
