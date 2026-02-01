import mongoose, { Schema, model } from 'mongoose';

const RadarObjectSchema = new Schema(
  {
    label: { type: String },
    kind: { type: String },
    position: { lat: Number, lng: Number, alt: Number },
    velocity: { x: Number, y: Number, z: Number },
    detectedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

const RadarObject = mongoose.models.RadarObject || model('RadarObject', RadarObjectSchema);
export default RadarObject;
