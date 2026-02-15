
import dotenv from 'dotenv';
dotenv.config();

export const adminConfig = {
  secret: process.env.ADMIN_SECRET || 'changeme_in_production',
};
