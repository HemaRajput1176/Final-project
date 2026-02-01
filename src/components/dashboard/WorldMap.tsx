import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface TrackingPoint {
  id: string;
  type: 'satellite' | 'missile' | 'launch-site' | 'ground-station';
  lat: number;
  lon: number;
  name: string;
  status: 'active' | 'tracking' | 'alert';
}

const WorldMap = () => {
  const [trackingPoints, setTrackingPoints] = useState<TrackingPoint[]>([
    { id: 'isro', type: 'launch-site', lat: 48, lon: 42, name: 'ISRO Sriharikota', status: 'active' },
    { id: 'ground1', type: 'ground-station', lat: 55, lon: 30, name: 'Bangalore Station', status: 'active' },
    { id: 'ground2', type: 'ground-station', lat: 35, lon: 75, name: 'Port Blair Station', status: 'active' },
    { id: 'sat1', type: 'satellite', lat: 40, lon: 50, name: 'GSAT-30', status: 'tracking' },
    { id: 'sat2', type: 'satellite', lat: 30, lon: 65, name: 'RISAT-2B', status: 'tracking' },
  ]);

  const [missilePath, setMissilePath] = useState<{ x: number; y: number }[]>([]);
  const [missileActive, setMissileActive] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setTrackingPoints(prev => prev.map(point => {
        if (point.type === 'satellite') {
          return {
            ...point,
            lon: point.lon + 0.3 > 95 ? 5 : point.lon + 0.3,
          };
        }
        return point;
      }));
    }, 100);

    return () => clearInterval(interval);
  }, []);

  const getMarkerColor = (type: string, status: string) => {
    if (status === 'alert') return 'bg-destructive';
    switch (type) {
      case 'satellite': return 'bg-primary';
      case 'missile': return 'bg-destructive';
      case 'launch-site': return 'bg-hud-yellow';
      case 'ground-station': return 'bg-hud-cyan';
      default: return 'bg-primary';
    }
  };

  return (
    <div className="hud-panel h-full">
      <div className="hud-panel-header">
        <span className="text-primary">🌍</span>
        <span>Surveillance Map</span>
        <div className="ml-auto flex items-center gap-3 text-xs">
          <span className="text-muted-foreground">TRACKING: {trackingPoints.length}</span>
        </div>
      </div>

      <div className="relative h-[350px] md:h-[400px] p-4">
        {/* Map Background with Grid */}
        <div className="relative w-full h-full rounded-lg overflow-hidden border border-border/50 world-map-grid bg-background/80">
          {/* Simplified World Map SVG */}
          <svg
            viewBox="0 0 100 60"
            className="w-full h-full opacity-30"
            preserveAspectRatio="xMidYMid meet"
          >
            {/* Continents simplified paths */}
            <path
              d="M20,20 Q25,15 35,18 L40,22 L38,28 L30,30 L22,28 Z"
              fill="none"
              stroke="hsl(150, 100%, 50%)"
              strokeWidth="0.3"
            />
            <path
              d="M55,20 Q65,15 75,20 L80,30 L75,40 L60,38 L55,30 Z"
              fill="none"
              stroke="hsl(150, 100%, 50%)"
              strokeWidth="0.3"
            />
            <path
              d="M40,25 Q50,20 60,25 L65,35 L55,45 L45,42 L38,35 Z"
              fill="none"
              stroke="hsl(150, 100%, 50%)"
              strokeWidth="0.3"
            />
            {/* India Region Highlight */}
            <rect
              x="35"
              y="25"
              width="20"
              height="20"
              fill="none"
              stroke="hsl(150, 100%, 50%)"
              strokeWidth="0.2"
              strokeDasharray="1,1"
            />
          </svg>

          {/* Tracking Points */}
          {trackingPoints.map(point => (
            <motion.div
              key={point.id}
              className="absolute"
              initial={false}
              animate={{
                left: `${point.lon}%`,
                top: `${point.lat}%`,
              }}
              transition={{ duration: 0.5, ease: "linear" }}
            >
              <div className={`relative w-3 h-3 rounded-full ${getMarkerColor(point.type, point.status)}`}>
                <span className={`absolute inset-0 rounded-full ${getMarkerColor(point.type, point.status)} animate-ping opacity-75`}></span>
              </div>
              <div className="absolute left-4 top-0 whitespace-nowrap text-[10px] text-primary/80 font-mono">
                {point.name}
              </div>
            </motion.div>
          ))}

          {/* Missile Path */}
          {missileActive && missilePath.length > 1 && (
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              <polyline
                points={missilePath.map(p => `${p.x}%,${p.y}%`).join(' ')}
                fill="none"
                stroke="hsl(0, 80%, 50%)"
                strokeWidth="2"
                strokeDasharray="5,5"
              />
            </svg>
          )}

          {/* Coordinate Grid Labels */}
          <div className="absolute bottom-2 left-2 text-[8px] text-muted-foreground font-mono">
            68°E - 97°E
          </div>
          <div className="absolute top-2 right-2 text-[8px] text-muted-foreground font-mono">
            6°N - 37°N
          </div>
        </div>

        {/* Legend */}
        <div className="absolute bottom-6 right-6 flex flex-col gap-1 text-[10px] bg-background/80 p-2 rounded border border-border/50">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-hud-yellow"></span>
            <span>Launch Site</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-hud-cyan"></span>
            <span>Ground Station</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary"></span>
            <span>Satellite</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-destructive"></span>
            <span>Missile</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorldMap;