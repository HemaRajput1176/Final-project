import dotenv from 'dotenv';

dotenv.config();

// Core Server
export const NODE_ENV = process.env.NODE_ENV || 'development';
export const PORT = Number(process.env.PORT) || 4000;

// Database
export const MONGO_URI = process.env.MONGO_URI || '';

// Security
// In production, ensure JWT_SECRET is set; in development provide a safe fallback
export const JWT_SECRET = process.env.JWT_SECRET || (NODE_ENV === 'production' ? '' : 'dev_jwt_secret_change_me');

// Frontend
export const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

