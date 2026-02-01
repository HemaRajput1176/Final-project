import { useEffect, useState, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { motion } from 'framer-motion';
import { telemetryAPI } from '@/lib/api';
import { useSocket } from '@/hooks/useSocket';
import { useAuth } from '@/contexts/AuthContext';

interface TelemetryData {
  time: string;
  altitude: number;
  speed: number;
  fuel: number;
  distance: number;
}

interface TelemetryPanelProps {
  launched: boolean;
}

const TelemetryPanel = ({ launched }: TelemetryPanelProps) => {
  const [data, setData] = useState<TelemetryData[]>([]);
  const [currentStats, setCurrentStats] = useState({
    altitude: 0,
    speed: 0,
    fuel: 100,
    distance: 0,
    temperature: 25,
    pressure: 101.3,
  });
  const statsRef = useRef(currentStats);

  useEffect(() => {
    statsRef.current = currentStats;
  }, [currentStats]);

  const { isAuthenticated } = useAuth();

  // Socket for real-time updates
  const { emit } = useSocket({
    'update-telemetry': (telemetryData: any) => {
      if (telemetryData && telemetryData.data) {
        const stats = telemetryData.data;
        setCurrentStats(prev => ({
          altitude: stats.altitude || prev.altitude,
          speed: stats.speed || prev.speed,
          fuel: stats.fuel !== undefined ? stats.fuel : prev.fuel,
          distance: stats.distance || prev.distance,
          temperature: stats.temperature || prev.temperature,
          pressure: stats.pressure || prev.pressure,
        }));

        const newPoint: TelemetryData = {
          time: new Date(telemetryData.timestamp || Date.now()).toLocaleTimeString(),
          altitude: stats.altitude || 0,
          speed: stats.speed || 0,
          fuel: stats.fuel !== undefined ? stats.fuel : 100,
          distance: stats.distance || 0,
        };

        setData(prev => [...prev.slice(-19), newPoint]);
      }
    },
  });

  useEffect(() => {
    if (isAuthenticated) {
      loadTelemetry();
    }
  }, [isAuthenticated]);

  const loadTelemetry = async () => {
    try {
      const telemetry = await telemetryAPI.getAll();
      if (telemetry && telemetry.length > 0) {
        const latest = telemetry[0];
        if (latest.data) {
          setCurrentStats({
            altitude: latest.data.altitude || 0,
            speed: latest.data.speed || 0,
            fuel: latest.data.fuel !== undefined ? latest.data.fuel : 100,
            distance: latest.data.distance || 0,
            temperature: latest.data.temperature || 25,
            pressure: latest.data.pressure || 101.3,
          });
        }
        // Convert to chart data
        const chartData = telemetry.slice(0, 20).reverse().map((t: any) => ({
          time: new Date(t.timestamp || t.createdAt).toLocaleTimeString(),
          altitude: t.data?.altitude || 0,
          speed: t.data?.speed || 0,
          fuel: t.data?.fuel !== undefined ? t.data.fuel : 100,
          distance: t.data?.distance || 0,
        }));
        setData(chartData);
      }
    } catch (error) {
      console.error('Failed to load telemetry:', error);
    }
  };

  useEffect(() => {
    if (!launched) {
      console.log('⏸️ Telemetry updates paused - missile not launched');
      return;
    }

    console.log('▶️ Starting telemetry updates - missile is launched!');

    const interval = setInterval(() => {
      const newData = {
        altitude: statsRef.current.altitude + Math.random() * 50 + 20,
        speed: statsRef.current.speed + Math.random() * 100 + 50,
        fuel: Math.max(statsRef.current.fuel - Math.random() * 2, 0),
        distance: statsRef.current.distance + Math.random() * 10 + 5,
        temperature: statsRef.current.temperature + Math.random() * 5,
        pressure: Math.max(statsRef.current.pressure - Math.random() * 2, 0),
      };

      console.log('📊 Telemetry update:', newData);

      // Update local state immediately
      setCurrentStats(newData);

      const payload = {
        timestamp: Date.now(),
        data: newData,
      };

      // Emit over socket for real-time UI regardless of auth
      emit('new-telemetry', payload);

      // Add to chart data
      const newPoint: TelemetryData = {
        time: new Date().toLocaleTimeString(),
        altitude: newData.altitude,
        speed: newData.speed,
        fuel: newData.fuel,
        distance: newData.distance,
      };
      setData(prev => [...prev.slice(-19), newPoint]);

      // Persist to backend only when authenticated
      if (isAuthenticated) {
        telemetryAPI.create({ data: newData }).catch(console.error);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [launched, isAuthenticated]);

  return (
    <div className="hud-panel h-full">
      <div className="hud-panel-header">
        <span className="text-primary">📊</span>
        <span>Telemetry Data</span>
      </div>

      <div className="p-4 space-y-4">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <div className="text-center p-3 bg-background/50 rounded-lg border border-border/30">
            <motion.div
              className="telemetry-value text-primary"
              animate={{ opacity: [1, 0.7, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            >
              {currentStats.altitude.toFixed(1)}
            </motion.div>
            <div className="telemetry-label">Altitude (km)</div>
          </div>

          <div className="text-center p-3 bg-background/50 rounded-lg border border-border/30">
            <motion.div
              className="telemetry-value text-hud-cyan"
              animate={{ opacity: [1, 0.7, 1] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            >
              {currentStats.speed.toFixed(0)}
            </motion.div>
            <div className="telemetry-label">Speed (m/s)</div>
          </div>

          <div className="text-center p-3 bg-background/50 rounded-lg border border-border/30">
            <motion.div
              className={`telemetry-value ${currentStats.fuel < 30 ? 'text-destructive' : 'text-hud-yellow'}`}
              animate={{ opacity: currentStats.fuel < 30 ? [1, 0.3, 1] : 1 }}
              transition={{ duration: 0.5, repeat: Infinity }}
            >
              {currentStats.fuel.toFixed(1)}%
            </motion.div>
            <div className="telemetry-label">Fuel</div>
          </div>

          <div className="text-center p-3 bg-background/50 rounded-lg border border-border/30">
            <div className="telemetry-value text-primary">{currentStats.distance.toFixed(1)}</div>
            <div className="telemetry-label">Distance (km)</div>
          </div>

          <div className="text-center p-3 bg-background/50 rounded-lg border border-border/30">
            <div className="telemetry-value text-hud-red">{currentStats.temperature.toFixed(0)}°C</div>
            <div className="telemetry-label">Temperature</div>
          </div>

          <div className="text-center p-3 bg-background/50 rounded-lg border border-border/30">
            <div className="telemetry-value text-hud-blue">{currentStats.pressure.toFixed(1)}</div>
            <div className="telemetry-label">Pressure (kPa)</div>
          </div>
        </div>

        {/* Altitude Graph */}
        <div className="telemetry-graph">
          <div className="absolute top-1 left-2 text-[10px] text-muted-foreground font-mono">ALTITUDE</div>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 20, right: 10, left: 10, bottom: 5 }}>
              <defs>
                <linearGradient id="altitudeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00ff88" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00ff88" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="altitude"
                stroke="#00ff88"
                strokeWidth={2}
                fill="url(#altitudeGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Speed Graph */}
        <div className="telemetry-graph">
          <div className="absolute top-1 left-2 text-[10px] text-muted-foreground font-mono">VELOCITY</div>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 20, right: 10, left: 10, bottom: 5 }}>
              <Line
                type="monotone"
                dataKey="speed"
                stroke="#00ffff"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default TelemetryPanel;