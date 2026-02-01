import { Request, Response } from 'express';
import RadarObject from '../models/RadarObject.model';

export async function listRadar(_req: Request, res: Response) {
  try {
    const items = await RadarObject.find().sort({ detectedAt: -1 }).limit(200).lean().exec();
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Failed to list radar objects' });
  }
}

export async function createRadarObject(req: Request, res: Response) {
  try {
    const created = await RadarObject.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ message: 'Failed to create radar object', error: String(err) });
  }
}
