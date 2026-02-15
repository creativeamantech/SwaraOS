
import jwt from 'jsonwebtoken';
import { authConfig } from '../config/auth.js';
import User from '../models/User.js';

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return next(); // Allow guest access (optional) or restrict

  const token = authHeader.split(' ')[1];
  if (!token) return next();

  jwt.verify(token, authConfig.jwtSecret, (err, decoded) => {
    if (err) return next(); // Invalid token, proceed as guest

    const user = User.findById(decoded.id);
    if (user) {
      req.user = user;
    }
    next();
  });
};

export const requireAuth = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ error: 'Authentication required' });
    }
    next();
};
