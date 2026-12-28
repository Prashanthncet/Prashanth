import { Suspense, useEffect } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import { useWorld } from '../world/store';
import { Centerpiece } from './Centerpiece';

declare global {
  interface Window {
    __sceneReady?: boolean;
  }
}

function ReadySignal() {
  const setReady = useWorld((s) => s.setReady);
  useEffect(() => {
    const t = window.setTimeout(() => {
      setReady();
      window.__sceneReady = true;
    }, 100);
    return () => window.clearTimeout(t);
  }, [setReady]);
  return null;
}

export function Experience({ isLight }: { isLight: boolean }) {
  const tier = useWorld((s) => s.tier);
  const setTier = useWorld((s) => s.setTier);
  const bg = isLight ? '#F7F6F3' : '#0A0A0C';

  return (
    <Canvas
      aria-hidden="true"
      dpr={tier === 'high' ? [1, 2] : [1, 1.5]}
      camera={{ fov: 46, near: 0.1, far: 70, position: [0, 0.2, 9.5] }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
      className="!fixed !inset-0 !h-dvh !w-screen pointer-events-none"
    >
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 14, 38]} />

      {/* Stronger Rim & Fill Lighting so 3D Pillars are clearly sculpted in Dark & Light modes */}
      <ambientLight intensity={isLight ? 1.15 : 0.75} />
      <directionalLight position={[0, 10, 12]} intensity={isLight ? 0.9 : 1.8} color="#FFFFFF" />
      <directionalLight position={[-10, 4, 4]} intensity={isLight ? 0.45 : 1.1} color="#FCA5A5" />
      <directionalLight position={[10, 4, 4]} intensity={isLight ? 0.45 : 1.1} color="#FDE68A" />
      <pointLight position={[0, 0, -6]} intensity={isLight ? 0.4 : 2.2} color="#E11D48" distance={28} />

      <PerformanceMonitor
        onDecline={() => setTier('medium')}
        onIncline={() => setTier('high')}
      />

      <Suspense fallback={null}>
        <Centerpiece isLight={isLight} />
        {tier !== 'low' && !isLight && (
          <EffectComposer>
            <Bloom
              luminanceThreshold={0.95}
              mipmapBlur
              intensity={0.65}
              radius={0.45}
            />
          </EffectComposer>
        )}
        <ReadySignal />
      </Suspense>
    </Canvas>
  );
}
