import { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { missilesAPI } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

interface MissileProps {
  launched: boolean;
}

const Missile = ({ launched }: MissileProps) => {
  const groupRef = useRef<THREE.Group>(null);
  const yRef = useRef(0);
  const launchedRef = useRef(launched);

  useEffect(() => {
    console.log('🚀 Missile component - launched prop changed to:', launched);
    launchedRef.current = launched;
  }, [launched]);

  useFrame((state) => {
    const group = groupRef.current;
    if (!group) return;

    // Gentle rotation for visual interest
    group.rotation.y += 0.01;

    // Use time delta for smoother/consistent ascent
    const delta = state.clock.getDelta();
    if (launchedRef.current && yRef.current < 50) {
      yRef.current += 1.5 * delta; // ~1.5 units per second
      group.position.y = yRef.current;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Main Body */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.15, 0.2, 2.5, 32]} />
        <meshStandardMaterial color="#00ff88" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Nose Cone */}
      <mesh position={[0, 1.55, 0]}>
        <coneGeometry args={[0.15, 0.6, 32]} />
        <meshStandardMaterial color="#00ff88" metalness={0.7} roughness={0.2} />
      </mesh>

      {/* Fins */}
      {[0, 90, 180, 270].map((rotation, i) => (
        <mesh key={i} position={[0, -1, 0]} rotation={[0, (rotation * Math.PI) / 180, 0]}>
          <boxGeometry args={[0.4, 0.5, 0.02]} />
          <meshStandardMaterial color="#00cc66" metalness={0.5} roughness={0.4} />
        </mesh>
      ))}

      {/* Engine Glow */}
      {launched && (
        <mesh position={[0, -1.5, 0]}>
          <coneGeometry args={[0.15, 0.8, 16]} />
          <meshBasicMaterial color="#ff4444" transparent opacity={0.8} />
        </mesh>
      )}

      {/* Stage Separators */}
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 0.05, 32]} />
        <meshStandardMaterial color="#004422" metalness={0.3} roughness={0.5} />
      </mesh>
      <mesh position={[0, -0.5, 0]}>
        <cylinderGeometry args={[0.21, 0.21, 0.05, 32]} />
        <meshStandardMaterial color="#004422" metalness={0.3} roughness={0.5} />
      </mesh>
    </group>
  );
};

const Satellite = () => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.005;
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1 + 2;
    }
  });

  return (
    <group ref={groupRef} position={[2, 2, 0]} scale={0.3}>
      {/* Body */}
      <mesh>
        <boxGeometry args={[0.5, 0.5, 0.5]} />
        <meshStandardMaterial color="#00ff88" metalness={0.5} roughness={0.3} />
      </mesh>

      {/* Solar Panels */}
      <mesh position={[-1, 0, 0]}>
        <boxGeometry args={[1.2, 0.02, 0.5]} />
        <meshStandardMaterial color="#0088ff" metalness={0.7} roughness={0.2} />
      </mesh>
      <mesh position={[1, 0, 0]}>
        <boxGeometry args={[1.2, 0.02, 0.5]} />
        <meshStandardMaterial color="#0088ff" metalness={0.7} roughness={0.2} />
      </mesh>

      {/* Antenna */}
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.3, 8]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
    </group>
  );
};

interface MissileViewer3DProps {
  launched: boolean;
  onLaunch: () => void;
}

const MissileViewer3D = ({ launched, onLaunch }: MissileViewer3DProps) => {
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isLaunching, setIsLaunching] = useState(false);
  const [missiles, setMissiles] = useState<any[]>([]);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      loadMissiles();
    }
  }, [isAuthenticated]);

  const loadMissiles = async () => {
    try {
      const data = await missilesAPI.getAll();
      setMissiles(data);
    } catch (error) {
      console.error('Failed to load missiles:', error);
    }
  };

  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const [voicesReady, setVoicesReady] = useState(false);

  useEffect(() => {
    // Robustly load voices and select a female voice when available
    const selectVoice = (voices: SpeechSynthesisVoice[]) => {
      const preferredNames = [
        'google uk english female', // Chrome
        'zira',                     // Windows
        'hazel',                    // Windows
        'susan', 'samantha', 'victoria', // macOS
      ];

      const lowerName = (v: SpeechSynthesisVoice) => v.name.toLowerCase();

      // Try exact known female voices first
      let chosen = voices.find(v => preferredNames.some(p => lowerName(v).includes(p)));

      // Fallback: any English female-sounding voice or en-US/en-GB
      if (!chosen) {
        chosen = voices.find(v => /en(-US|-GB)?/i.test(v.lang) && !/male|alex/i.test(v.name));
      }

      // Last fallback: first English voice
      if (!chosen) {
        chosen = voices.find(v => /en/i.test(v.lang)) || null;
      }

      voiceRef.current = chosen || null;
    };

    const initVoices = () => {
      const voices = speechSynthesis.getVoices();
      if (voices && voices.length > 0) {
        selectVoice(voices);
        setVoicesReady(true);
      }
    };

    initVoices();
    const handler = () => {
      initVoices();
    };
    speechSynthesis.addEventListener?.('voiceschanged', handler);

    return () => {
      // Clean up listener if supported
      speechSynthesis.removeEventListener?.('voiceschanged', handler);
    };
  }, []);

  const speakText = (text: string): Promise<void> => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return Promise.resolve();
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    if (voiceRef.current) utterance.voice = voiceRef.current;
    utterance.lang = 'en-US';
    utterance.rate = 0.95;
    utterance.pitch = 1.1;
    utterance.volume = 0.95;
    return new Promise((resolve) => {
      utterance.onend = () => resolve();
      utterance.onerror = () => resolve(); // Resolve on error too

      // Safety timeout in case onend never fires
      setTimeout(() => resolve(), 3000); // Max 3 seconds per phrase

      if (!voicesReady && !utterance.voice) setTimeout(() => speechSynthesis.speak(utterance), 100);
      else speechSynthesis.speak(utterance);
    });
  };

  const speakNumber = (n: number): Promise<void> => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return Promise.resolve();
    const utterance = new SpeechSynthesisUtterance(String(n));
    if (voiceRef.current) utterance.voice = voiceRef.current;
    utterance.lang = 'en-US';
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 0.95;
    return new Promise((resolve) => {
      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();
      setTimeout(() => resolve(), 1500); // Max 1.5 seconds per number
      speechSynthesis.speak(utterance);
    });
  };

  const startLaunchSequence = async () => {
    console.log('🚀 Launch sequence started');
    setIsLaunching(true);
    // Phrase first and wait for completion to sync timing
    await speakText("Hema, your missile is ready to launch");

    // Create missile record only if authenticated to avoid 401 redirects
    try {
      if (isAuthenticated) {
        await missilesAPI.create({
          name: `Missile-${Date.now()}`,
          type: 'Ballistic',
          speed: 5000,
          status: 'launching',
        });
        await loadMissiles();
      }
    } catch (error) {
      console.warn('Missile create skipped/failed:', error);
    }

    // Reverse countdown 8 -> 1 driven by speech end events for perfect sync
    for (let count = 8; count >= 1; count--) {
      console.log(`Countdown: ${count}`);
      setCountdown(count);
      await speakNumber(count);
    }

    // Launch after countdown completes
    console.log('🚀 Calling onLaunch - missile should now fly!');
    setCountdown(null);
    setIsLaunching(false);
    onLaunch();
  };

  return (
    <div className="hud-panel h-full">
      <div className="hud-panel-header">
        <span className="text-primary">🚀</span>
        <span>3D Missile Monitor</span>
        <span className={`ml-auto status-indicator ${launched ? 'alert' : isLaunching ? 'warning' : 'active'}`}>
          <span className={`w-2 h-2 rounded-full ${launched ? 'bg-destructive' :
            isLaunching ? 'bg-warning animate-pulse' :
              'bg-primary'
            } animate-blip-pulse`}></span>
          {launched ? 'LAUNCHED' : isLaunching ? 'LAUNCHING...' : 'STANDBY'}
        </span>
      </div>

      <div className="h-[280px] md:h-[320px] relative">
        <Canvas frameloop="always">
          <PerspectiveCamera makeDefault position={[4, 2, 4]} fov={50} />
          <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />

          <ambientLight intensity={0.3} color="#00ff88" />
          <directionalLight position={[5, 10, 7]} intensity={1} color="#00ff88" />
          <pointLight position={[-5, 5, -5]} intensity={0.5} color="#00ffff" />

          {/* Ground Grid */}
          <gridHelper args={[10, 20, '#00ff88', '#003311']} position={[0, -1.5, 0]} />

          <Missile launched={launched} />
          <Satellite />
        </Canvas>

        {/* Countdown Overlay */}
        {countdown && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm">
            <div className="text-center">
              <div className="text-9xl font-bold text-primary launch-countdown font-mono">
                {countdown}
              </div>
              <div className="text-2xl text-primary/80 mt-4 font-mono tracking-wider">
                MISSILE LAUNCH SEQUENCE
              </div>
              <div className="text-lg text-warning mt-2 font-mono">
                T-{countdown} SECONDS
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 pt-0 space-y-2">
        <div className="text-xs text-muted-foreground font-mono mb-2">
          Active Missiles: {missiles.length}
        </div>
        <button
          onClick={startLaunchSequence}
          disabled={launched || isLaunching}
          className={`w-full hud-button ${launched || isLaunching ? 'opacity-50 cursor-not-allowed' : 'danger'}`}
        >
          {launched ? 'MISSILE IN FLIGHT' : isLaunching ? `LAUNCHING... ${countdown || ''}` : 'INITIATE LAUNCH SEQUENCE'}
        </button>
      </div>
    </div>
  );
};

export default MissileViewer3D;