import mongoose, { Schema, model } from 'mongoose';

const SatelliteSchema = new Schema(
  {
    name: { type: String, required: true },
    noradId: { type: Number },
    operator: { type: String },
    position: { lat: Number, lng: Number, alt: Number }
  },
  { timestamps: true }
);

const Satellite = mongoose.models.Satellite || model('Satellite', SatelliteSchema);
export default Satellite;
