
import { adminConfig } from '../config/admin.js';

export const adminAuth = (req, res, next) => {
  const adminSecret = req.headers['x-admin-secret'];

  if (!adminSecret || adminSecret !== adminConfig.secret) {
    return res.status(403).json({ error: 'Unauthorized: Invalid Admin Secret' });
  }

  next();
};
