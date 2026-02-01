import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { missilesAPI } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

interface MissionControlProps {
  launched: boolean;
}

const MissionControl = ({ launched }: MissionControlProps) => {
  const [activeTab, setActiveTab] = useState('controls');
  const [systemStatus, setSystemStatus] = useState('NOMINAL');
  const [signalStrength, setSignalStrength] = useState({ uplink: 4, downlink: 5 });
  const [missionLog, setMissionLog] = useState([
    { time: new Date().toLocaleTimeString(), message: 'System initialized', type: 'normal' as const },
  ]);
  const [missiles, setMissiles] = useState<any[]>([]);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      loadMissiles();
      addToLog('Telemetry online', 'success');
    }
  }, [isAuthenticated]);

  const loadMissiles = async () => {
    try {
      const data = await missilesAPI.getAll();
      setMissiles(data);
      if (data.length > 0) {
        addToLog(`Loaded ${data.length} missile(s)`, 'normal');
      }
    } catch (error) {
      console.error('Failed to load missiles:', error);
      addToLog('Failed to load missiles', 'error');
    }
  };

  const tabs = [
    { id: 'controls', label: 'MISSION CONTROL', icon: '🎛️' },
    { id: 'systems', label: 'SYSTEMS', icon: '⚙️' },
    { id: 'comms', label: 'COMMUNICATIONS', icon: '📡' },
    { id: 'data', label: 'DATA LOG', icon: '📊' }
  ];

  const addToLog = (message: string, type: 'normal' | 'success' | 'warning' | 'error' = 'normal') => {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
    setMissionLog(prev => [...prev, { time: timeString, message, type }]);
  };

  const handleTrackTarget = async () => {
    addToLog('Target tracking initiated', 'success');
    await loadMissiles();
  };

  const handleRecalibrate = () => {
    addToLog('System recalibration started', 'warning');
    setTimeout(() => {
      addToLog('System recalibration completed', 'success');
    }, 3000);
  };

  const handleEmergencyStop = () => {
    addToLog('EMERGENCY STOP ACTIVATED', 'error');
    setSystemStatus('EMERGENCY');
    setTimeout(() => {
      setSystemStatus('NOMINAL');
      addToLog('System returned to normal status', 'success');
    }, 5000);
  };

  const handleSignalBoost = () => {
    const newStrength = Math.min(signalStrength.uplink + 1, 5);
    setSignalStrength(prev => ({ ...prev, uplink: newStrength }));
    addToLog(`Signal boost applied - Uplink: ${newStrength}/5`, 'success');
  };

  const handleSendCommand = () => {
    addToLog('Command sent to satellite', 'success');
  };

  const handlePingSatellite = () => {
    addToLog('Satellite ping sent - Response: 45ms', 'normal');
  };

  const handleExportData = () => {
    addToLog('Data export initiated', 'normal');
    // In a real app, this would trigger a download
    setTimeout(() => {
      addToLog('Data export completed', 'success');
    }, 2000);
  };

  const handleClearLog = () => {
    setMissionLog([]);
    addToLog('Mission log cleared', 'warning');
  };

  return (
    <div className="hud-panel h-full">
      <div className="hud-panel-header">
        <span className="text-primary">🎯</span>
        <span>MISSION CONTROL CENTER</span>
        <span className={`ml-auto status-indicator ${systemStatus === 'NOMINAL' ? 'active' : 'warning'}`}>
          <span className={`w-2 h-2 rounded-full ${systemStatus === 'NOMINAL' ? 'bg-primary' : 'bg-warning'} animate-blip-pulse`}></span>
          {systemStatus}
        </span>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-border mb-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-2 px-3 text-xs font-mono transition-colors ${
              activeTab === tab.id
                ? 'text-primary border-b-2 border-primary bg-primary/10'
                : 'text-muted-foreground hover:text-primary'
            }`}
          >
            <span className="mr-1">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'controls' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <button 
                className="hud-button secondary"
                onClick={handleTrackTarget}
              >
                <span className="text-sm">📍</span>
                TRACK TARGET
              </button>
              <button 
                className="hud-button secondary"
                onClick={handleRecalibrate}
              >
                <span className="text-sm">🔄</span>
                RECALIBRATE
              </button>
              <button 
                className="hud-button warning"
                onClick={handleEmergencyStop}
              >
                <span className="text-sm">⚠️</span>
                EMERGENCY STOP
              </button>
              <button 
                className="hud-button secondary"
                onClick={handleSignalBoost}
              >
                <span className="text-sm">📡</span>
                SIGNAL BOOST
              </button>
            </div>

            <div className="border border-border rounded p-3">
              <h4 className="text-primary font-mono text-sm mb-2">LAUNCH PARAMETERS</h4>
              <div className="space-y-2 text-xs font-mono">
                <div className="flex justify-between">
                  <span>Trajectory:</span>
                  <span className="text-primary">OPTIMAL</span>
                </div>
                <div className="flex justify-between">
                  <span>Fuel Status:</span>
                  <span className="text-primary">100%</span>
                </div>
                <div className="flex justify-between">
                  <span>Weather:</span>
                  <span className="text-primary">CLEAR</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'systems' && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-2">
              {[
                { name: 'PROPULSION', status: 'ONLINE', value: '98%' },
                { name: 'NAVIGATION', status: 'ONLINE', value: '100%' },
                { name: 'COMMUNICATIONS', status: 'ONLINE', value: '95%' },
                { name: 'POWER SYSTEMS', status: 'ONLINE', value: '100%' },
                { name: 'THERMAL CONTROL', status: 'ONLINE', value: '92%' },
                { name: 'ATTITUDE CONTROL', status: 'ONLINE', value: '97%' }
              ].map((system) => (
                <div key={system.name} className="flex items-center justify-between p-2 border border-border rounded">
                  <span className="font-mono text-xs">{system.name}</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-primary">{system.value}</span>
                    <span className={`w-2 h-2 rounded-full ${system.status === 'ONLINE' ? 'bg-primary' : 'bg-destructive'} animate-pulse`}></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'comms' && (
          <div className="space-y-3">
            <div className="border border-border rounded p-3">
              <h4 className="text-primary font-mono text-sm mb-2">SIGNAL STRENGTH</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-mono text-xs">UPLINK</span>
                  <div className="flex space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className={`w-1 h-4 ${i < signalStrength.uplink ? 'bg-primary' : 'bg-muted'}`}></div>
                    ))}
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-mono text-xs">DOWNLINK</span>
                  <div className="flex space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className={`w-1 h-4 ${i < signalStrength.downlink ? 'bg-primary' : 'bg-muted'}`}></div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button 
                className="hud-button secondary text-xs"
                onClick={handleSendCommand}
              >
                SEND COMMAND
              </button>
              <button 
                className="hud-button secondary text-xs"
                onClick={handlePingSatellite}
              >
                PING SATELLITE
              </button>
            </div>
          </div>
        )}

        {activeTab === 'data' && (
          <div className="space-y-3">
            <div className="border border-border rounded p-3 max-h-32 overflow-y-auto">
              <h4 className="text-primary font-mono text-sm mb-2">MISSION LOG</h4>
              <div className="space-y-1 text-xs font-mono">
                {missionLog.map((entry, index) => (
                  <div 
                    key={index} 
                    className={`${
                      entry.type === 'success' ? 'text-primary' :
                      entry.type === 'warning' ? 'text-warning' :
                      entry.type === 'error' ? 'text-destructive' :
                      'text-muted-foreground'
                    }`}
                  >
                    [{entry.time}] {entry.message}
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button 
                className="hud-button secondary text-xs"
                onClick={handleExportData}
              >
                EXPORT DATA
              </button>
              <button 
                className="hud-button secondary text-xs"
                onClick={handleClearLog}
              >
                CLEAR LOG
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MissionControl;