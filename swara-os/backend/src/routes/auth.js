
import express from 'express';
import AuthController from '../controllers/AuthController.js';

const router = express.Router();

// Simplified flow: Client sends Google Token info, Backend verifies/creates user
router.post('/google', AuthController.mockGoogleLogin);

export default router;
