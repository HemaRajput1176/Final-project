import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { systemAPI } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

interface StatusPanelProps {
  launched: boolean;
}

const StatusPanel = ({ launched }: StatusPanelProps) => {
  const [systemHealth, setSystemHealth] = useState<any>(null);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      loadSystemHealth();
      const interval = setInterval(loadSystemHealth, 10000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  const loadSystemHealth = async () => {
    try {
      const health = await systemAPI.health();
      setSystemHealth(health);
    } catch (error) {
      console.error('Failed to load system health:', error);
    }
  };

  const systems = [
    { name: 'Radar System', status: 'online' },
    { name: 'Satellite Link', status: systemHealth?.mongoState === 1 ? 'online' : 'offline' },
    { name: 'Ground Stations', status: 'online' },
    { name: 'Missile Defense', status: launched ? 'active' : 'standby' },
    { name: 'Tracking System', status: 'online' },
    { name: 'Communication', status: systemHealth?.status === 'ok' ? 'online' : 'offline' },
  ];

  return (
    <div className="hud-panel">
      <div className="hud-panel-header">
        <span className="text-primary">⚡</span>
        <span>System Status</span>
      </div>

      <div className="p-4">
        {/* Main Status */}
        <div className="text-center mb-4 p-3 rounded-lg bg-background/50 border border-border/30">
          <div className="telemetry-label mb-1">OPERATIONAL STATUS</div>
          <motion.div
            className={`text-2xl font-display uppercase tracking-wider ${
              launched ? 'text-destructive text-glow-intense' : 'text-primary text-glow'
            }`}
            animate={launched ? { opacity: [1, 0.5, 1] } : {}}
            transition={{ duration: 0.5, repeat: Infinity }}
          >
            {launched ? 'COMBAT MODE' : 'SURVEILLANCE'}
          </motion.div>
        </div>

        {/* Systems Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {systems.map((system, i) => (
            <div
              key={i}
              className="flex items-center gap-2 p-2 rounded bg-background/30 border border-border/20"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  system.status === 'online'
                    ? 'bg-primary animate-blip-pulse'
                    : system.status === 'active'
                    ? 'bg-destructive animate-blip-pulse'
                    : 'bg-hud-yellow'
                }`}
              />
              <div>
                <div className="text-[10px] text-muted-foreground">{system.name}</div>
                <div className={`text-xs uppercase ${
                  system.status === 'online'
                    ? 'text-primary'
                    : system.status === 'active'
                    ? 'text-destructive'
                    : 'text-hud-yellow'
                }`}>
                  {system.status}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Alerts */}
        {launched && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-4 p-3 rounded-lg bg-destructive/10 border border-destructive/50 text-center"
          >
            <motion.div
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 0.5, repeat: Infinity }}
              className="text-destructive font-display text-sm uppercase tracking-wider"
            >
              ⚠️ MISSILE LAUNCH DETECTED ⚠️
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default StatusPanel;