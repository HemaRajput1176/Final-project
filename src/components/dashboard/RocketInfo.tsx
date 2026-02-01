import { motion } from 'framer-motion';

const RocketInfo = () => {
  const stages = [
    { name: 'Stage 1 - S200', fuel: 'Solid', thrust: '510 kN', status: 'Ready' },
    { name: 'Stage 2 - L110', fuel: 'Liquid', thrust: '1598 kN', status: 'Ready' },
    { name: 'Stage 3 - C25', fuel: 'Cryogenic', thrust: '200 kN', status: 'Ready' },
  ];

  return (
    <div className="hud-panel">
      <div className="hud-panel-header">
        <span className="text-primary">🛰️</span>
        <span>Multistage Rocket Info</span>
      </div>

      <div className="p-4 space-y-3">
        {/* Rocket Visualization */}
        <div className="flex justify-center mb-4">
          <div className="relative">
            {/* Stage 3 - Top */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="w-8 h-12 mx-auto bg-gradient-to-b from-primary to-primary/50 rounded-t-full border border-primary/50"
            />
            
            {/* Stage 2 - Middle */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="w-12 h-16 mx-auto bg-gradient-to-b from-primary/70 to-primary/30 border-x border-primary/50"
            />
            
            {/* Stage 1 - Bottom */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="w-16 h-20 mx-auto bg-gradient-to-b from-primary/50 to-primary/20 border-x border-b border-primary/50 rounded-b-sm"
            >
              {/* Fins */}
              <div className="absolute bottom-0 -left-2 w-3 h-8 bg-primary/40 skew-x-[-15deg]" />
              <div className="absolute bottom-0 -right-2 w-3 h-8 bg-primary/40 skew-x-[15deg]" />
            </motion.div>
          </div>
        </div>

        {/* Stage Info */}
        {stages.map((stage, i) => (
          <div
            key={i}
            className="flex items-center justify-between p-2 rounded bg-background/30 border border-border/20"
          >
            <div>
              <div className="text-xs font-display text-primary">{stage.name}</div>
              <div className="text-[10px] text-muted-foreground">
                {stage.fuel} • {stage.thrust}
              </div>
            </div>
            <span className="status-indicator active text-[10px]">
              {stage.status}
            </span>
          </div>
        ))}

        {/* Specs */}
        <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-border/30">
          <div className="text-center">
            <div className="telemetry-value text-sm text-primary">640 T</div>
            <div className="telemetry-label text-[9px]">Total Mass</div>
          </div>
          <div className="text-center">
            <div className="telemetry-value text-sm text-primary">43.4 m</div>
            <div className="telemetry-label text-[9px]">Height</div>
          </div>
          <div className="text-center">
            <div className="telemetry-value text-sm text-primary">4000 kg</div>
            <div className="telemetry-label text-[9px]">Payload (GTO)</div>
          </div>
          <div className="text-center">
            <div className="telemetry-value text-sm text-primary">10000 kg</div>
            <div className="telemetry-label text-[9px]">Payload (LEO)</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RocketInfo;