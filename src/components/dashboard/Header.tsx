import { motion } from 'framer-motion';

interface HeaderProps {
  launched: boolean;
}

const Header = ({ launched }: HeaderProps) => {
  return (
    <header className="hud-panel mb-4">
      <div className="p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {/* Logo */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="w-12 h-12 rounded-full border-2 border-primary flex items-center justify-center bg-background"
          >
            <span className="text-2xl">🛰️</span>
          </motion.div>
          
          <div>
            <h1 className="text-xl md:text-2xl font-display font-bold text-primary text-glow tracking-wider">
              ISRO SPACE & MISSILE COMMAND
            </h1>
            <p className="text-xs text-muted-foreground font-mono">
              Surveillance • Tracking • Launch Simulation
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Time */}
          <div className="text-right hidden md:block">
            <div className="text-xs text-muted-foreground">MISSION TIME</div>
            <motion.div
              className="font-mono text-lg text-primary tabular-nums"
              animate={{ opacity: [1, 0.7, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            >
              {new Date().toLocaleTimeString('en-US', { hour12: false })}
            </motion.div>
          </div>

          {/* Status */}
          <div className={`status-indicator ${launched ? 'alert' : 'active'}`}>
            <motion.span
              className={`w-3 h-3 rounded-full ${launched ? 'bg-destructive' : 'bg-primary'}`}
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
            <span className="font-display text-sm">
              {launched ? 'COMBAT MODE' : 'OPERATIONAL'}
            </span>
          </div>
        </div>
      </div>

      {/* Alert Banner */}
      {launched && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          className="bg-destructive/20 border-t border-destructive/50 px-4 py-2 text-center"
        >
          <motion.span
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 0.5, repeat: Infinity }}
            className="text-destructive font-display text-sm tracking-wider"
          >
            ⚠️ ALERT: MISSILE LAUNCH IN PROGRESS - ALL SYSTEMS TRACKING ⚠️
          </motion.span>
        </motion.div>
      )}
    </header>
  );
};

export default Header;