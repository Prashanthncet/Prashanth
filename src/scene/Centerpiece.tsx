import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useWorld } from '../world/store';
import { useReducedMotion } from '../world/quality';

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Cinematic 3D Tech Corridor (Text-Safe Framing):
 * - Architectural compute monoliths stay at wide outer margins (|x| >= 7.5) and deep horizon (z <= -6)
 *   so they NEVER sit behind the left-side hero text.
 * - Data pulses glide strictly along the lower floor rails (y = -3.1), never crossing text.
 * - Light mode uses bright warm-stone pillars (#EAE5DC) and soft contrast;
 *   Dark mode uses visible brushed-graphite pillars (#24242B) with rim lighting.
 */
export function Centerpiece({ isLight }: { isLight: boolean }) {
  const scrollProgress = useWorld((s) => s.scrollProgress);
  const reduced = useReducedMotion();
  const { camera } = useThree();

  const streamsRef = useRef<(THREE.Mesh | null)[]>([]);

  const crimson = isLight ? '#BE123C' : '#E11D48';
  const amber = isLight ? '#D97706' : '#F59E0B';
  const pillarColor = isLight ? '#EAE5DC' : '#24242B';
  const gridMain = isLight ? '#D8D2C7' : '#2E2E38';
  const gridSub = isLight ? '#ECE7DF' : '#18181D';

  const { pillars, streams } = useMemo(() => {
    const p: { x: number; z: number; h: number; ledY: number; isAmber: boolean }[] = [];
    for (let i = 0; i < 6; i++) {
      const z = -6 - i * 4.5;
      // Keep pillars outside the text & portrait core
      p.push({
        x: -8.6 - (i % 2) * 1.6,
        z,
        h: 7.4,
        ledY: -0.4 + (i % 3) * 0.8,
        isAmber: i % 3 === 0,
      });
      p.push({
        x: 8.6 + (i % 2) * 1.6,
        z,
        h: 7.4,
        ledY: 0.3 - (i % 3) * 0.7,
        isAmber: i % 2 === 1,
      });
    }

    const rnd = seeded(2026);
    const s: { x: number; y: number; z0: number; speed: number; len: number; isAmber: boolean }[] = [];
    for (let i = 0; i < 20; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      s.push({
        x: side * (2.5 + rnd() * 6.5),
        y: -3.15,
        z0: -rnd() * 24,
        speed: 2.5 + rnd() * 2.5,
        len: 0.9 + rnd() * 1.4,
        isAmber: i % 4 === 0,
      });
    }
    return { pillars: p, streams: s };
  }, []);

  useFrame(({ clock, pointer }, delta) => {
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    const targetZ = THREE.MathUtils.lerp(9.5, -2.5, scrollProgress);
    const targetX = reduced ? 0 : pointer.x * 0.3;
    const targetY = 0.2 + (reduced ? 0 : pointer.y * 0.16);

    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, dt * 3);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, dt * 3);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, dt * 3);
    camera.lookAt(0, -0.1, camera.position.z - 14);

    if (!reduced) {
      streams.forEach((st, i) => {
        const mesh = streamsRef.current[i];
        if (!mesh) return;
        const z = ((st.z0 + t * st.speed + 24) % 28) - 24;
        mesh.position.z = z;
      });
    }
  });

  return (
    <group>
      {/* Perspective Tech Floor & Ceiling Grids */}
      <gridHelper args={[68, 48, gridMain, gridSub]} position={[0, -3.3, -12]} />
      <gridHelper args={[68, 48, gridMain, gridSub]} position={[0, 4.3, -12]} />

      {/* Outer Margin Architectural Server Monoliths */}
      {pillars.map((pl, idx) => (
        <group key={idx} position={[pl.x, 0.4, pl.z]}>
          <RoundedBox args={[1.4, pl.h, 1.5]} radius={0.07}>
            <meshStandardMaterial
              color={pillarColor}
              roughness={isLight ? 0.72 : 0.4}
              metalness={isLight ? 0.12 : 0.6}
            />
          </RoundedBox>
          {/* Glowing Inner Edge Strip */}
          <mesh position={[pl.x < 0 ? 0.71 : -0.71, pl.ledY, 0]}>
            <boxGeometry args={[0.04, 2.0, 0.14]} />
            <meshStandardMaterial
              color={pl.isAmber ? amber : crimson}
              emissive={pl.isAmber ? amber : crimson}
              emissiveIntensity={isLight ? 0.75 : 1.75}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Floor-Level Data Stream Pulses */}
      {streams.map((st, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            streamsRef.current[idx] = el;
          }}
          position={[st.x, st.y, st.z0]}
        >
          <boxGeometry args={[0.045, 0.03, st.len]} />
          <meshStandardMaterial
            color={st.isAmber ? amber : crimson}
            emissive={st.isAmber ? amber : crimson}
            emissiveIntensity={isLight ? 0.65 : 1.6}
            transparent
            opacity={isLight ? 0.5 : 0.8}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}
