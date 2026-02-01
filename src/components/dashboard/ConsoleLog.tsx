import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface LogEntry {
  id: number;
  timestamp: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
}

interface ConsoleLogProps {
  launched: boolean;
}

const ConsoleLog = ({ launched }: ConsoleLogProps) => {
  const [logs, setLogs] = useState<LogEntry[]>([
    { id: 1, timestamp: '00:00:00', message: 'System initialized', type: 'info' },
    { id: 2, timestamp: '00:00:01', message: 'Radar systems online', type: 'success' },
    { id: 3, timestamp: '00:00:02', message: 'Satellite link established', type: 'success' },
    { id: 4, timestamp: '00:00:03', message: 'Ground stations connected', type: 'info' },
    { id: 5, timestamp: '00:00:04', message: 'Awaiting command input...', type: 'info' },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [idCounter, setIdCounter] = useState(6);

  const addLog = (message: string, type: LogEntry['type'] = 'info') => {
    const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
    setLogs(prev => [...prev, { id: idCounter, timestamp, message, type }]);
    setIdCounter(prev => prev + 1);
  };

  useEffect(() => {
    if (launched) {
      addLog('ALERT: Launch sequence initiated', 'warning');
      
      const timeouts = [
        setTimeout(() => addLog('Missile systems armed', 'warning'), 500),
        setTimeout(() => addLog('Ignition sequence started', 'error'), 1000),
        setTimeout(() => addLog('MISSILE LAUNCHED', 'error'), 1500),
        setTimeout(() => addLog('Radar tracking active', 'info'), 2000),
        setTimeout(() => addLog('Telemetry data streaming', 'success'), 2500),
        setTimeout(() => addLog('Tracking target coordinates', 'info'), 3000),
      ];

      return () => timeouts.forEach(clearTimeout);
    }
  }, [launched]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  useEffect(() => {
    const interval = setInterval(() => {
      const messages = [
        { msg: 'Satellite telemetry received', type: 'info' as const },
        { msg: 'Ground station ping: 24ms', type: 'info' as const },
        { msg: 'System health: NOMINAL', type: 'success' as const },
        { msg: 'Orbital data updated', type: 'info' as const },
        { msg: 'Signal strength: 98%', type: 'success' as const },
      ];
      const random = messages[Math.floor(Math.random() * messages.length)];
      addLog(random.msg, random.type);
    }, 5000);

    return () => clearInterval(interval);
  }, [idCounter]);

  const getTypeColor = (type: LogEntry['type']) => {
    switch (type) {
      case 'error': return 'text-destructive';
      case 'warning': return 'text-hud-yellow';
      case 'success': return 'text-primary';
      default: return 'text-muted-foreground';
    }
  };

  return (
    <div className="hud-panel h-full">
      <div className="hud-panel-header">
        <span className="text-primary">💻</span>
        <span>System Console</span>
        <span className="ml-auto text-xs text-muted-foreground">
          {logs.length} entries
        </span>
      </div>

      <div 
        ref={scrollRef}
        className="h-[180px] overflow-y-auto p-3 font-mono text-xs space-y-1 scrollbar-thin"
      >
        <AnimatePresence>
          {logs.slice(-50).map(log => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="console-log flex gap-2"
            >
              <span className="timestamp">[{log.timestamp}]</span>
              <span className={getTypeColor(log.type)}>{log.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Command Input */}
      <div className="p-3 border-t border-border/30">
        <div className="flex items-center gap-2 bg-background/50 rounded px-3 py-2 border border-border/30">
          <span className="text-primary">{'>'}</span>
          <input
            type="text"
            placeholder="Enter command..."
            className="flex-1 bg-transparent text-xs text-primary placeholder:text-muted-foreground outline-none font-mono"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.currentTarget.value) {
                addLog(`$ ${e.currentTarget.value}`, 'info');
                addLog('Command acknowledged', 'success');
                e.currentTarget.value = '';
              }
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default ConsoleLog;