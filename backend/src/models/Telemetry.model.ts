import mongoose, { Schema, model } from 'mongoose';

const TelemetrySchema = new Schema(
  {
    sourceId: { type: Schema.Types.ObjectId, ref: 'Missile' },
    timestamp: { type: Date, default: Date.now },
    data: { type: Schema.Types.Mixed }
  },
  { timestamps: true }
);

const Telemetry = mongoose.models.Telemetry || model('Telemetry', TelemetrySchema);
export default Telemetry;
