// src/controllers/missile.controller.ts
import { Request, Response } from 'express';
import Missile from '../models/Missile.model';

export const createMissile = async (req: Request, res: Response) => {
  try {
    const missile = await Missile.create(req.body);
    res.status(201).json(missile);
  } catch (err) {
    res.status(500).json({ error: err });
  }
};

export const getAllMissiles = async (req: Request, res: Response) => {
  try {
    const missiles = await Missile.find();
    res.json(missiles);
  } catch (err) {
    res.status(500).json({ error: err });
  }
};
