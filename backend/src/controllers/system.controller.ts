import { Request, Response } from 'express';
import mongoose from 'mongoose';

export async function health(_req: Request, res: Response) {
  const mongoState = mongoose.connection.readyState;
  res.json({ status: 'ok', mongoState });
}

export async function stats(_req: Request, res: Response) {
  const collections = Object.keys(mongoose.connection.collections);
  res.json({ collections });
}
