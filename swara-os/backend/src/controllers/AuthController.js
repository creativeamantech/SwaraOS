
import jwt from 'jsonwebtoken';
import { authConfig } from '../config/auth.js';
import User from '../models/User.js';

class AuthController {
    // Mock Google Login for prototype (skipping full Passport setup for simplicity in this env)
    // In production, use PassportJS strategy properly
    async mockGoogleLogin(req, res) {
        const { email, id, name, photo } = req.body;

        if (!email || !id) {
            return res.status(400).json({ error: 'Invalid Google Profile Data' });
        }

        const user = User.findOrCreate({ id, email, name, picture: photo });

        const token = jwt.sign({ id: user.id, email: user.email }, authConfig.jwtSecret, {
            expiresIn: '7d'
        });

        res.json({ token, user });
    }
}

export default new AuthController();
