import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { radarAPI } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

interface Blip {
  id: string;
  type: 'satellite' | 'missile' | 'aircraft';
  x: number;
  y: number;
  label: string;
}

const RadarDisplay = () => {
  const [blips, setBlips] = useState<Blip[]>([]);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      loadRadarObjects();
      const interval = setInterval(loadRadarObjects, 5000);
      return () => clearInterval(interval);
    } else {
      // Fallback demo data
      setBlips([
        { id: 'sat1', type: 'satellite', x: 35, y: 25, label: 'SAT-01' },
        { id: 'sat2', type: 'satellite', x: 70, y: 60, label: 'SAT-02' },
        { id: 'air1', type: 'aircraft', x: 45, y: 55, label: 'UAV-03' },
        { id: 'air2', type: 'aircraft', x: 20, y: 70, label: 'UAV-07' },
      ]);
    }
  }, [isAuthenticated]);

  const loadRadarObjects = async () => {
    try {
      const radarObjects = await radarAPI.getAll();
      const convertedBlips: Blip[] = radarObjects.map((obj: any, index: number) => {
        // Convert position to radar screen coordinates (0-100%)
        const lat = obj.position?.lat || 0;
        const lng = obj.position?.lng || 0;
        const x = Math.max(5, Math.min(95, ((lng + 180) / 360) * 100));
        const y = Math.max(5, Math.min(95, ((90 - lat) / 180) * 100));
        
        return {
          id: obj._id || `obj-${index}`,
          type: (obj.kind === 'missile' ? 'missile' : obj.kind === 'satellite' ? 'satellite' : 'aircraft') as Blip['type'],
          x,
          y,
          label: obj.label || obj.kind || 'UNKNOWN',
        };
      });
      
      if (convertedBlips.length > 0) {
        setBlips(convertedBlips);
      }
    } catch (error) {
      console.error('Failed to load radar objects:', error);
    }
  };

  return (
    <div className="hud-panel h-full">
      <div className="hud-panel-header">
        <span className="text-primary">📡</span>
        <span>Radar System</span>
        <span className="ml-auto status-indicator active">
          <span className="w-2 h-2 rounded-full bg-primary animate-blip-pulse"></span>
          ACTIVE
        </span>
      </div>
      
      <div className="p-4 flex flex-col items-center">
        <div className="radar-container w-48 h-48 md:w-56 md:h-56">
          {/* Grid */}
          <div className="radar-grid"></div>
          
          {/* Center point */}
          <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-primary rounded-full -translate-x-1/2 -translate-y-1/2 z-10"></div>
          
          {/* Sweep */}
          <div className="radar-sweep"></div>
          
          {/* Blips */}
          {blips.map(blip => (
            <motion.div
              key={blip.id}
              className={`radar-blip ${blip.type}`}
              initial={false}
              animate={{
                left: `${blip.x}%`,
                top: `${blip.y}%`,
              }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
              title={blip.label}
            />
          ))}
        </div>

        {/* Legend */}
        <div className="mt-4 flex gap-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary"></span>
            <span className="text-muted-foreground">Satellite</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-destructive"></span>
            <span className="text-muted-foreground">Missile</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-hud-cyan"></span>
            <span className="text-muted-foreground">Aircraft</span>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-4 grid grid-cols-3 gap-3 w-full text-center">
          <div>
            <div className="telemetry-value text-primary">{blips.filter(b => b.type === 'satellite').length}</div>
            <div className="telemetry-label">Satellites</div>
          </div>
          <div>
            <div className="telemetry-value text-hud-cyan">{blips.filter(b => b.type === 'aircraft').length}</div>
            <div className="telemetry-label">Aircraft</div>
          </div>
          <div>
            <div className="telemetry-value text-destructive">{blips.filter(b => b.type === 'missile').length}</div>
            <div className="telemetry-label">Missiles</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RadarDisplay;