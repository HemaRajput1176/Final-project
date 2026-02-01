import { Request, Response } from 'express';
import Telemetry from '../models/Telemetry.model';

export async function listTelemetry(_req: Request, res: Response) {
  try {
    const items = await Telemetry.find().sort({ timestamp: -1 }).limit(200).lean().exec();
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Failed to list telemetry' });
  }
}

export async function createTelemetry(req: Request, res: Response) {
  try {
    const created = await Telemetry.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ message: 'Failed to create telemetry', error: String(err) });
  }
}

export async function getTelemetry(req: Request, res: Response) {
  try {
    const item = await Telemetry.findById(req.params.id).lean().exec();
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: 'Failed to get telemetry' });
  }
}
