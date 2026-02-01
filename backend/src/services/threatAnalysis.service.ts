// Very small threat analysis stub
export function assessThreat(telemetry: any) {
  // basic heuristic: if object has speed > threshold mark medium
  try {
    const speed = telemetry?.speed || 0;
    if (speed > 2000) return { level: 'high', reason: 'High speed detected' };
    if (speed > 500) return { level: 'medium', reason: 'Elevated speed' };
    return { level: 'low', reason: 'Normal' };
  } catch (err) {
    return { level: 'unknown', reason: 'error' };
  }
}
