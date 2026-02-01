import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import User from '../models/User.model';
import { JWT_SECRET } from '../config/env';

export async function register(req: Request, res: Response) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'email and password required' });
    
    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    const exists = await User.findOne({ email }).exec();
    if (exists) return res.status(409).json({ message: 'User already exists' });
    
    // Password will be automatically hashed by the pre-save hook in User model
    const created = await User.create({ email, password });
    res.status(201).json({ id: created._id, email: created.email });
  } catch (err: any) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'User already exists' });
    }
    res.status(500).json({ message: 'Registration failed', error: String(err) });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'email and password required' });
    
    // Don't use .lean() here - we need the full document to use instance methods
    const user = await User.findOne({ email }).exec();
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    
    // Compare password using bcrypt
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) return res.status(401).json({ message: 'Invalid credentials' });
    
    const token = jwt.sign(
      { sub: user._id.toString(), email: user.email },
      JWT_SECRET || 'dev_secret',
      { expiresIn: '12h' }
    );
    res.json({ token });
  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: String(err) });
  }
}
