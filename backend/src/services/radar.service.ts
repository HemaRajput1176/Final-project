import RadarObject from '../models/RadarObject.model';

export async function ingestRadar(obj: Partial<typeof RadarObject>) {
  // store radar object - simple wrapper
  return RadarObject.create(obj as any);
}
