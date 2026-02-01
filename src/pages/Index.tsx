import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/dashboard/Header';
import RadarDisplay from '@/components/dashboard/RadarDisplay';
import WorldMap from '@/components/dashboard/WorldMap';
import LeafletMap from '@/components/dashboard/LeafletMap';
import MissileViewer3D from '@/components/dashboard/MissileViewer3D';
import TelemetryPanel from '@/components/dashboard/TelemetryPanel';
import ConsoleLog from '@/components/dashboard/ConsoleLog';
import StatusPanel from '@/components/dashboard/StatusPanel';
import RocketInfo from '@/components/dashboard/RocketInfo';
import MissionControl from '@/components/dashboard/MissionControl';

const Index = () => {
  const [launched, setLaunched] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const { isAuthenticated, login, register, loading } = useAuth();
  const [loginAttempted, setLoginAttempted] = useState(false);

  // Auto-login with test credentials
  useEffect(() => {
    if (!loading && !isAuthenticated && !loginAttempted) {
      setLoginAttempted(true);
      login('test@example.com', 'testpassword123').catch(async () => {
        // If login fails, try registering first
        try {
          await register('test@example.com', 'testpassword123');
        } catch (err) {
          console.error('Auto-login failed:', err);
        }
      });
    }
  }, [loading, isAuthenticated, loginAttempted, login, register]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleLaunch = () => {
    console.log('✅ handleLaunch called - setting launched to true');
    setLaunched(true);
  };

  return (
    <div className="min-h-screen bg-background p-2 md:p-4 scanlines relative overflow-hidden">
      {/* Background Grid */}
      <div className="fixed inset-0 pointer-events-none opacity-20 world-map-grid" />

      {/* Scan Line Effect */}
      <div className="fixed inset-0 pointer-events-none">
        <motion.div
          className="absolute w-full h-1 bg-gradient-to-b from-transparent via-primary/30 to-transparent"
          animate={{ y: ['0vh', '100vh'] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        />
      </div>

      <div className="relative z-10 max-w-[1800px] mx-auto">
        <Header launched={launched} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Column - Map & Telemetry */}
          <div className="lg:col-span-8 space-y-4">
            {/* Leaflet Map */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
            >
              <LeafletMap />
            </motion.div>

            {/* World Map */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <WorldMap />
            </motion.div>

            {/* Bottom Row - Telemetry & Console */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <TelemetryPanel launched={launched} />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <ConsoleLog launched={launched} />
              </motion.div>
            </div>

            {/* Mission Control Panel */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <MissionControl launched={launched} />
            </motion.div>
          </div>

          {/* Right Column - 3D, Radar, Status */}
          <div className="lg:col-span-4 space-y-4">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <MissileViewer3D launched={launched} onLaunch={handleLaunch} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <RadarDisplay />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <StatusPanel launched={launched} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
            >
              <RocketInfo />
            </motion.div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-4 text-center text-xs text-muted-foreground font-mono py-2">
          <span className="text-primary">●</span> ISRO COMMAND CENTER v2.0 |
          CLASSIFIED | {currentTime.toLocaleDateString()} {currentTime.toLocaleTimeString()}
        </footer>
      </div>
    </div>
  );
};

export default Index;