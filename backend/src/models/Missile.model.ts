// src/models/missile.model.ts
import mongoose, { Schema, Document } from 'mongoose';

export interface IMissile extends Document {
  name: string;
  type: string;
  speed: number;
  status: string;
  createdAt: Date;
}

const MissileSchema: Schema = new Schema({
  name: { type: String, required: true },
  type: { type: String, required: true },
  speed: { type: Number, required: true },
  status: { type: String, default: 'ready' },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IMissile>('Missile', MissileSchema);

