import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Gamepad2,
  X,
  Volume2,
  VolumeX,
  RotateCcw,
  Trophy,
  Heart,
  Zap,
  Crosshair,
  Play,
} from 'lucide-react';
import { usePortfolio } from '../../context/usePortfolio';

const ARENA_HALF = 17;
const LEADERBOARD_KEY = 'prashanth_3d_game_scores_v1';

interface ScoreEntry {
  score: number;
  wave: number;
  kills: number;
  date: string;
}

type WeaponType = 'pistol' | 'shotgun' | 'smg';
type DropType = 'health' | 'shotgun' | 'smg' | 'nuke';

const DROP_COLORS: Record<DropType, number> = {
  health: 0x4dff88,
  shotgun: 0xff9d3c,
  smg: 0x4da3ff,
  nuke: 0xfff04d,
};

const DROP_LABELS: Record<DropType, string> = {
  health: '+35 HP',
  shotgun: 'SHOTGUN',
  smg: 'SMG',
  nuke: 'NUKE!',
};

function loadScores(): ScoreEntry[] {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    return raw ? (JSON.parse(raw) as ScoreEntry[]) : [];
  } catch {
    return [];
  }
}

function saveScore(entry: ScoreEntry): ScoreEntry[] {
  const next = [...loadScores(), entry]
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

// Tiny procedural Web Audio API sound engine (zero external mp3 files needed!)
function playTone(
  enabled: boolean,
  freq: number,
  endFreq: number,
  duration: number,
  type: OscillatorType = 'triangle',
  volume = 0.08
) {
  if (!enabled) return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = (playTone as unknown as { ctx?: AudioContext }).ctx ?? new AudioCtx();
    (playTone as unknown as { ctx?: AudioContext }).ctx = ctx;
    if (ctx.state === 'suspended') ctx.resume();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), ctx.currentTime + duration);

    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // ignore audio restrictions
  }
}

interface HudState {
  phase: 'menu' | 'playing' | 'gameover';
  hp: number;
  maxHp: number;
  score: number;
  wave: number;
  kills: number;
  weapon: WeaponType;
  weaponTimer: number;
  dashReady: boolean;
  banner: string | null;
}

const INITIAL_HUD: HudState = {
  phase: 'menu',
  hp: 100,
  maxHp: 100,
  score: 0,
  wave: 1,
  kills: 0,
  weapon: 'pistol',
  weaponTimer: 0,
  dashReady: true,
  banner: null,
};

export const ZombieSurvivalModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  const { data } = usePortfolio();
  const mountRef = useRef<HTMLDivElement>(null);
  const [hud, setHud] = useState<HudState>(INITIAL_HUD);
  const [muted, setMuted] = useState(false);
  const [scores, setScores] = useState<ScoreEntry[]>(loadScores);
  const mutedRef = useRef(muted);
  const startGameRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  // Close with Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const accentNum = parseInt(data.theme.accentHex.replace('#', ''), 16) || 0xe11d48;

    // Scene setup inspired by Naresh-Khatri/3d-portfolio world.ts
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07080d);
    scene.fog = new THREE.Fog(0x07080d, 26, 62);

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 120);
    camera.position.set(0, 19, 17);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lighting
    scene.add(new THREE.HemisphereLight(0xaec4ff, 0x1c1626, 1.05));
    const sun = new THREE.DirectionalLight(0xffffff, 1.9);
    sun.position.set(12, 26, 14);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -22;
    sun.shadow.camera.right = 22;
    sun.shadow.camera.top = 22;
    sun.shadow.camera.bottom = -22;
    scene.add(sun);

    const accentGlow = new THREE.PointLight(accentNum, 3.2, 28);
    accentGlow.position.set(0, 4, 0);
    scene.add(accentGlow);

    // Ground & Grid
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(ARENA_HALF * 2 + 12, ARENA_HALF * 2 + 12),
      new THREE.MeshStandardMaterial({ color: 0x0d0f16, roughness: 0.9, metalness: 0.15 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(ARENA_HALF * 2, 24, accentNum, 0x222636);
    grid.position.y = 0.02;
    scene.add(grid);

    // Arena Boundary Fence / Obelisks
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1a1d28, roughness: 0.7 });
    const crystalMat = new THREE.MeshStandardMaterial({
      color: accentNum,
      emissive: accentNum,
      emissiveIntensity: 1.8,
    });
    const wallBorderGeo = new THREE.BoxGeometry(ARENA_HALF * 2 + 0.6, 0.7, 0.45);
    const north = new THREE.Mesh(wallBorderGeo, pillarMat);
    north.position.set(0, 0.35, -ARENA_HALF - 0.3);
    const south = north.clone();
    south.position.z = ARENA_HALF + 0.3;
    const east = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.7, ARENA_HALF * 2 + 0.6), pillarMat);
    east.position.set(ARENA_HALF + 0.3, 0.35, 0);
    const west = east.clone();
    west.position.x = -ARENA_HALF - 0.3;
    scene.add(north, south, east, west);

    const corners = [
      [-ARENA_HALF, -ARENA_HALF],
      [ARENA_HALF, -ARENA_HALF],
      [-ARENA_HALF, ARENA_HALF],
      [ARENA_HALF, ARENA_HALF],
    ];
    corners.forEach(([cx, cz]) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.6, 1.4), pillarMat);
      p.position.set(cx, 1.8, cz);
      p.castShadow = true;
      const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.45), crystalMat);
      cap.position.set(cx, 4.1, cz);
      scene.add(p, cap);
    });

    // Player Mesh
    const playerGroup = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.45, 0.9, 6, 12),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.2 })
    );
    body.position.y = 0.95;
    body.castShadow = true;
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.22, 0.35),
      new THREE.MeshStandardMaterial({ color: accentNum, emissive: accentNum, emissiveIntensity: 1.5 })
    );
    visor.position.set(0, 1.32, 0.38);
    const gun = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.18, 0.95),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.2 })
    );
    gun.position.set(0.42, 0.95, 0.55);
    playerGroup.add(body, visor, gun);
    scene.add(playerGroup);

    // Entities
    interface Bullet {
      mesh: THREE.Mesh;
      vx: number;
      vz: number;
      life: number;
      damage: number;
    }
    interface Enemy {
      group: THREE.Group;
      hp: number;
      maxHp: number;
      speed: number;
      radius: number;
      damage: number;
      scoreVal: number;
      hitFlash: number;
      bodyMat: THREE.MeshStandardMaterial;
    }
    interface Drop {
      group: THREE.Group;
      core: THREE.Mesh;
      type: DropType;
      life: number;
    }
    interface Particle {
      mesh: THREE.Mesh;
      vx: number;
      vy: number;
      vz: number;
      life: number;
      maxLife: number;
    }

    const bullets: Bullet[] = [];
    const enemies: Enemy[] = [];
    const drops: Drop[] = [];
    const particles: Particle[] = [];

    const bulletGeo = new THREE.SphereGeometry(0.16, 8, 8);
    const particleGeo = new THREE.BoxGeometry(0.18, 0.18, 0.18);

    // Game runtime state
    let phase: 'menu' | 'playing' | 'gameover' = 'menu';
    let hp = 100;
    const maxHp = 100;
    let score = 0;
    let wave = 1;
    let kills = 0;
    let weapon: WeaponType = 'pistol';
    let weaponTimer = 0;
    let shootCd = 0;
    let dashCd = 0;
    let dashTime = 0;
    let dashDirX = 0;
    let dashDirZ = 0;
    let spawnTimer = 0.6;
    let zombiesRemainingInWave = 8;
    let hurtFlash = 0;
    let banner: string | null = null;
    let bannerTimer = 0;
    let screenShake = 0;
    let hudTick = 0;

    // Input state
    const keys = new Set<string>();
    const mouse = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const aimPoint = new THREE.Vector3(0, 0, 5);
    let firing = false;

    const showBanner = (text: string, duration = 2.0) => {
      banner = text;
      bannerTimer = duration;
    };

    const pushHud = () => {
      setHud({
        phase,
        hp: Math.max(0, Math.round(hp)),
        maxHp,
        score,
        wave,
        kills,
        weapon,
        weaponTimer: Math.max(0, Number(weaponTimer.toFixed(1))),
        dashReady: dashCd <= 0,
        banner,
      });
    };

    const spawnBurst = (x: number, y: number, z: number, color: number, count = 8) => {
      const mat = new THREE.MeshBasicMaterial({ color });
      for (let i = 0; i < count; i++) {
        const mesh = new THREE.Mesh(particleGeo, mat);
        mesh.position.set(x, y, z);
        const angle = Math.random() * Math.PI * 2;
        const spd = 2.5 + Math.random() * 5.5;
        scene.add(mesh);
        particles.push({
          mesh,
          vx: Math.cos(angle) * spd,
          vy: 2 + Math.random() * 4.5,
          vz: Math.sin(angle) * spd,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.55,
        });
      }
    };

    const spawnDrop = (x: number, z: number, forced?: DropType) => {
      const r = Math.random();
      const type: DropType =
        forced ?? (r < 0.35 ? 'health' : r < 0.62 ? 'shotgun' : r < 0.88 ? 'smg' : 'nuke');
      const color = DROP_COLORS[type];
      const group = new THREE.Group();
      const geo =
        type === 'health'
          ? new THREE.OctahedronGeometry(0.45)
          : type === 'shotgun'
          ? new THREE.BoxGeometry(0.75, 0.32, 0.36)
          : type === 'smg'
          ? new THREE.BoxGeometry(0.55, 0.32, 0.4)
          : new THREE.IcosahedronGeometry(0.5);
      const core = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2.0 })
      );
      core.position.y = 0.75;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.58, 0.74, 24),
        new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.05;
      group.add(core, ring);
      group.position.set(x, 0, z);
      scene.add(group);
      drops.push({ group, core, type, life: 13 });
    };

    const spawnZombie = () => {
      const side = Math.floor(Math.random() * 4);
      let x = 0;
      let z = 0;
      if (side === 0) {
        x = (Math.random() - 0.5) * ARENA_HALF * 1.8;
        z = -ARENA_HALF + 0.6;
      } else if (side === 1) {
        x = (Math.random() - 0.5) * ARENA_HALF * 1.8;
        z = ARENA_HALF - 0.6;
      } else if (side === 2) {
        x = -ARENA_HALF + 0.6;
        z = (Math.random() - 0.5) * ARENA_HALF * 1.8;
      } else {
        x = ARENA_HALF - 0.6;
        z = (Math.random() - 0.5) * ARENA_HALF * 1.8;
      }

      const roll = Math.random();
      const isBrute = wave >= 2 && roll > 0.82;
      const isRunner = !isBrute && roll > 0.55;

      const scale = isBrute ? 1.45 : isRunner ? 0.88 : 1.05;
      const baseColor = isBrute ? 0x6d28d9 : isRunner ? 0xd97706 : 0x3f6212;
      const bodyMat = new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.8 });

      const group = new THREE.Group();
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.75 * scale, 1.15 * scale, 0.55 * scale), bodyMat);
      torso.position.y = 0.7 * scale;
      torso.castShadow = true;
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.56 * scale, 0.56 * scale, 0.56 * scale), bodyMat);
      head.position.y = 1.55 * scale;
      head.castShadow = true;
      const eyeMat = new THREE.MeshBasicMaterial({ color: isBrute ? 0xff2a4b : 0xfef08a });
      const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.11 * scale, 0.08 * scale, 0.08 * scale), eyeMat);
      eyeL.position.set(-0.13 * scale, 1.58 * scale, 0.29 * scale);
      const eyeR = eyeL.clone();
      eyeR.position.x = 0.13 * scale;
      group.add(torso, head, eyeL, eyeR);
      group.position.set(x, 0, z);
      scene.add(group);

      const maxZhp = (isBrute ? 85 : isRunner ? 28 : 42) + wave * 8;
      enemies.push({
        group,
        hp: maxZhp,
        maxHp: maxZhp,
        speed: (isBrute ? 2.4 : isRunner ? 5.1 : 3.3) + Math.min(2.2, wave * 0.22),
        radius: 0.65 * scale,
        damage: isBrute ? 22 : isRunner ? 10 : 14,
        scoreVal: isBrute ? 250 : isRunner ? 125 : 100,
        hitFlash: 0,
        bodyMat,
      });
    };

    const clearEntities = () => {
      bullets.splice(0).forEach((b) => scene.remove(b.mesh));
      enemies.splice(0).forEach((e) => scene.remove(e.group));
      drops.splice(0).forEach((d) => scene.remove(d.group));
      particles.splice(0).forEach((p) => scene.remove(p.mesh));
    };

    const startGame = () => {
      clearEntities();
      phase = 'playing';
      hp = 100;
      score = 0;
      wave = 1;
      kills = 0;
      weapon = 'pistol';
      weaponTimer = 0;
      shootCd = 0;
      dashCd = 0;
      dashTime = 0;
      spawnTimer = 0.4;
      zombiesRemainingInWave = 8;
      playerGroup.position.set(0, 0, 0);
      showBanner('WAVE 1 — SURVIVE!', 2.0);
      playTone(!mutedRef.current, 260, 520, 0.22, 'triangle', 0.09);
      pushHud();
    };

    startGameRef.current = startGame;

    const fireWeapon = () => {
      const dx = aimPoint.x - playerGroup.position.x;
      const dz = aimPoint.z - playerGroup.position.z;
      const baseAngle = Math.atan2(dx, dz);
      const speed = 26;

      const makeShot = (angleOffset: number, damage: number, color: number) => {
        const a = baseAngle + angleOffset;
        const mesh = new THREE.Mesh(bulletGeo, new THREE.MeshBasicMaterial({ color }));
        mesh.position.set(
          playerGroup.position.x + Math.sin(a) * 0.9,
          1.0,
          playerGroup.position.z + Math.cos(a) * 0.9
        );
        scene.add(mesh);
        bullets.push({
          mesh,
          vx: Math.sin(a) * speed,
          vz: Math.cos(a) * speed,
          life: 1.4,
          damage,
        });
      };

      if (weapon === 'shotgun') {
        for (let i = -2; i <= 2; i++) makeShot(i * 0.11, 24, 0xff9d3c);
        shootCd = 0.46;
        screenShake = 0.18;
        playTone(!mutedRef.current, 160, 48, 0.15, 'sawtooth', 0.09);
      } else if (weapon === 'smg') {
        makeShot((Math.random() - 0.5) * 0.09, 22, 0x4da3ff);
        shootCd = 0.085;
        playTone(!mutedRef.current, 520, 180, 0.06, 'square', 0.05);
      } else {
        makeShot(0, 26, accentNum);
        shootCd = 0.2;
        playTone(!mutedRef.current, 380, 110, 0.08, 'triangle', 0.07);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
        e.preventDefault();
      }
      keys.add(k);
      if ((k === ' ' || k === 'shift') && phase === 'playing' && dashCd <= 0) {
        let mx = 0;
        let mz = 0;
        if (keys.has('w') || keys.has('arrowup')) mz -= 1;
        if (keys.has('s') || keys.has('arrowdown')) mz += 1;
        if (keys.has('a') || keys.has('arrowleft')) mx -= 1;
        if (keys.has('d') || keys.has('arrowright')) mx += 1;
        if (mx === 0 && mz === 0) {
          mx = aimPoint.x - playerGroup.position.x;
          mz = aimPoint.z - playerGroup.position.z;
        }
        const len = Math.hypot(mx, mz) || 1;
        dashDirX = mx / len;
        dashDirZ = mz / len;
        dashTime = 0.16;
        dashCd = 1.6;
        spawnBurst(playerGroup.position.x, 0.6, playerGroup.position.z, accentNum, 10);
        playTone(!mutedRef.current, 220, 660, 0.14, 'sine', 0.08);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());
    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };
    const onPointerDown = (e: PointerEvent) => {
      if (e.button === 0) firing = true;
    };
    const onPointerUp = () => {
      firing = false;
    };
    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('resize', onResize);

    // Main loop
    let animId = 0;
    let last = performance.now();

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      // Idle orbiting camera in menu
      if (phase === 'menu') {
        const t = now * 0.00035;
        camera.position.set(Math.sin(t) * 18, 15, Math.cos(t) * 18);
        camera.lookAt(0, 0, 0);
        playerGroup.rotation.y += dt * 0.6;
        renderer.render(scene, camera);
        return;
      }

      if (phase === 'playing') {
        // Aim raycast
        raycaster.setFromCamera(mouse, camera);
        raycaster.ray.intersectPlane(groundPlane, aimPoint);
        playerGroup.rotation.y = Math.atan2(
          aimPoint.x - playerGroup.position.x,
          aimPoint.z - playerGroup.position.z
        );

        // Movement
        if (dashTime > 0) {
          dashTime -= dt;
          playerGroup.position.x += dashDirX * 22 * dt;
          playerGroup.position.z += dashDirZ * 22 * dt;
        } else {
          let mx = 0;
          let mz = 0;
          if (keys.has('w') || keys.has('arrowup')) mz -= 1;
          if (keys.has('s') || keys.has('arrowdown')) mz += 1;
          if (keys.has('a') || keys.has('arrowleft')) mx -= 1;
          if (keys.has('d') || keys.has('arrowright')) mx += 1;
          if (mx !== 0 || mz !== 0) {
            const len = Math.hypot(mx, mz);
            playerGroup.position.x += (mx / len) * 7.8 * dt;
            playerGroup.position.z += (mz / len) * 7.8 * dt;
            body.position.y = 0.95 + Math.sin(now * 0.015) * 0.06;
          }
        }
        playerGroup.position.x = THREE.MathUtils.clamp(playerGroup.position.x, -ARENA_HALF + 0.8, ARENA_HALF - 0.8);
        playerGroup.position.z = THREE.MathUtils.clamp(playerGroup.position.z, -ARENA_HALF + 0.8, ARENA_HALF - 0.8);

        // Cooldowns & shooting
        if (dashCd > 0) dashCd -= dt;
        if (shootCd > 0) shootCd -= dt;
        if (hurtFlash > 0) hurtFlash -= dt;
        if (bannerTimer > 0) {
          bannerTimer -= dt;
          if (bannerTimer <= 0) banner = null;
        }
        if (weaponTimer > 0) {
          weaponTimer -= dt;
          if (weaponTimer <= 0) weapon = 'pistol';
        }
        if (firing && shootCd <= 0) fireWeapon();

        // Spawning & waves
        spawnTimer -= dt;
        if (zombiesRemainingInWave > 0 && spawnTimer <= 0 && enemies.length < 22) {
          spawnZombie();
          zombiesRemainingInWave -= 1;
          spawnTimer = Math.max(0.38, 1.35 - wave * 0.09);
        } else if (zombiesRemainingInWave === 0 && enemies.length === 0) {
          wave += 1;
          zombiesRemainingInWave = 6 + wave * 4;
          spawnTimer = 0.9;
          score += wave * 150;
          hp = Math.min(maxHp, hp + 20);
          spawnDrop((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14);
          showBanner(`WAVE ${wave}`, 2.2);
          playTone(!mutedRef.current, 320, 640, 0.25, 'triangle', 0.09);
        }

        // Update bullets
        for (let i = bullets.length - 1; i >= 0; i--) {
          const b = bullets[i];
          b.mesh.position.x += b.vx * dt;
          b.mesh.position.z += b.vz * dt;
          b.life -= dt;
          let hit = false;

          for (let j = enemies.length - 1; j >= 0; j--) {
            const e = enemies[j];
            const dist = Math.hypot(
              b.mesh.position.x - e.group.position.x,
              b.mesh.position.z - e.group.position.z
            );
            if (dist < e.radius + 0.2) {
              e.hp -= b.damage;
              e.hitFlash = 0.09;
              spawnBurst(b.mesh.position.x, 1.0, b.mesh.position.z, accentNum, 4);
              hit = true;
              if (e.hp <= 0) {
                score += e.scoreVal;
                kills += 1;
                spawnBurst(e.group.position.x, 1.0, e.group.position.z, 0xfef08a, 10);
                if (Math.random() < 0.16) spawnDrop(e.group.position.x, e.group.position.z);
                scene.remove(e.group);
                enemies.splice(j, 1);
                playTone(!mutedRef.current, 140, 55, 0.12, 'sawtooth', 0.07);
              }
              break;
            }
          }

          if (
            hit ||
            b.life <= 0 ||
            Math.abs(b.mesh.position.x) > ARENA_HALF + 2 ||
            Math.abs(b.mesh.position.z) > ARENA_HALF + 2
          ) {
            scene.remove(b.mesh);
            bullets.splice(i, 1);
          }
        }

        // Update enemies
        for (let i = enemies.length - 1; i >= 0; i--) {
          const e = enemies[i];
          const dx = playerGroup.position.x - e.group.position.x;
          const dz = playerGroup.position.z - e.group.position.z;
          const dist = Math.hypot(dx, dz) || 1;
          e.group.position.x += (dx / dist) * e.speed * dt;
          e.group.position.z += (dz / dist) * e.speed * dt;
          e.group.rotation.y = Math.atan2(dx, dz);

          if (e.hitFlash > 0) {
            e.hitFlash -= dt;
            e.bodyMat.emissive.setHex(0xffffff);
            e.bodyMat.emissiveIntensity = 0.65;
          } else {
            e.bodyMat.emissive.setHex(0x000000);
            e.bodyMat.emissiveIntensity = 0;
          }

          if (dist < e.radius + 0.55 && dashTime <= 0 && hurtFlash <= 0) {
            hp -= e.damage;
            hurtFlash = 0.45;
            screenShake = 0.3;
            spawnBurst(playerGroup.position.x, 1.0, playerGroup.position.z, 0xff2a4b, 8);
            playTone(!mutedRef.current, 120, 40, 0.2, 'sawtooth', 0.11);
            if (hp <= 0) {
              hp = 0;
              phase = 'gameover';
              const updated = saveScore({
                score,
                wave,
                kills,
                date: new Date().toLocaleDateString(),
              });
              setScores(updated);
              pushHud();
            }
          }
        }

        // Update drops
        for (let i = drops.length - 1; i >= 0; i--) {
          const d = drops[i];
          d.life -= dt;
          d.core.rotation.y += dt * 2.2;
          d.core.position.y = 0.72 + Math.sin(now * 0.004 + i) * 0.16;
          const dist = Math.hypot(
            playerGroup.position.x - d.group.position.x,
            playerGroup.position.z - d.group.position.z
          );
          if (dist < 1.25) {
            playTone(!mutedRef.current, 500, 920, 0.18, 'sine', 0.09);
            if (d.type === 'health') {
              hp = Math.min(maxHp, hp + 35);
            } else if (d.type === 'shotgun') {
              weapon = 'shotgun';
              weaponTimer = 14;
            } else if (d.type === 'smg') {
              weapon = 'smg';
              weaponTimer = 14;
            } else if (d.type === 'nuke') {
              score += enemies.length * 100;
              kills += enemies.length;
              enemies.splice(0).forEach((en) => {
                spawnBurst(en.group.position.x, 1.0, en.group.position.z, 0xfff04d, 12);
                scene.remove(en.group);
              });
              screenShake = 0.45;
              playTone(!mutedRef.current, 180, 32, 0.45, 'sawtooth', 0.13);
            }
            showBanner(DROP_LABELS[d.type], 1.3);
            scene.remove(d.group);
            drops.splice(i, 1);
            continue;
          }
          if (d.life <= 0) {
            scene.remove(d.group);
            drops.splice(i, 1);
          }
        }
      }

      // Update particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.vy -= 12 * dt;
        const s = Math.max(0.01, p.life / p.maxLife);
        p.mesh.scale.setScalar(s);
        if (p.life <= 0) {
          scene.remove(p.mesh);
          particles.splice(i, 1);
        }
      }

      // Follow camera smoothly with subtle shake
      const shakeX = screenShake > 0 ? (Math.random() - 0.5) * screenShake : 0;
      const shakeZ = screenShake > 0 ? (Math.random() - 0.5) * screenShake : 0;
      if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 1.4);

      camera.position.x = THREE.MathUtils.lerp(camera.position.x, playerGroup.position.x * 0.55 + shakeX, 0.08);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, playerGroup.position.z * 0.55 + 17 + shakeZ, 0.08);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, 19, 0.08);
      camera.lookAt(playerGroup.position.x * 0.45, 0, playerGroup.position.z * 0.45);
      accentGlow.position.set(playerGroup.position.x, 4, playerGroup.position.z);

      hudTick += dt;
      if (hudTick >= 0.08 && phase === 'playing') {
        hudTick = 0;
        pushHud();
      }

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, [open, data.theme.accentHex]);

  const handleRestart = useCallback(() => {
    startGameRef.current?.();
  }, []);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#07080d] flex flex-col overflow-hidden"
        >
          {/* Three.js Canvas Mount */}
          <div ref={mountRef} className="absolute inset-0 cursor-crosshair" />

          {/* Top Bar */}
          <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 py-4 pointer-events-none">
            <div className="flex items-center gap-3 pointer-events-auto">
              <div className="glass-panel rounded-xl px-3.5 py-2 flex items-center gap-2 border border-white/15">
                <Gamepad2 className="w-4 h-4" style={{ color: 'var(--accent-bright)' }} />
                <span className="font-display font-bold text-sm text-white">Zombie Survival 3D</span>
              </div>

              {hud.phase === 'playing' && (
                <div className="hidden sm:flex items-center gap-2 glass-panel rounded-xl px-3.5 py-2 border border-white/15 font-mono-label text-xs text-white">
                  <span style={{ color: 'var(--accent-bright)' }}>WAVE {hud.wave}</span>
                  <span className="text-white/25">|</span>
                  <span>SCORE {hud.score.toLocaleString()}</span>
                  <span className="text-white/25">|</span>
                  <span>KILLS {hud.kills}</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 pointer-events-auto">
              <button
                onClick={() => setMuted((m) => !m)}
                className="p-2.5 rounded-xl glass-panel border border-white/15 text-white hover:border-white/30 cursor-pointer"
                title={muted ? 'Unmute SFX' : 'Mute SFX'}
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl glass-panel border border-white/15 text-xs font-mono-label text-white hover:border-[var(--accent-bright)] cursor-pointer"
              >
                <X className="w-4 h-4" />
                Exit
              </button>
            </div>
          </div>

          {/* Center Banner */}
          <AnimatePresence>
            {hud.banner && hud.phase === 'playing' && (
              <motion.div
                initial={{ opacity: 0, y: -12, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12 }}
                className="relative z-10 pointer-events-none mx-auto mt-2 font-display font-bold text-2xl sm:text-3xl tracking-wide text-white px-6 py-2 rounded-2xl glass-panel border border-white/20"
                style={{ boxShadow: '0 0 28px var(--accent-glow)' }}
              >
                {hud.banner}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottom HUD during gameplay */}
          {hud.phase === 'playing' && (
            <div className="relative z-10 mt-auto px-4 sm:px-6 pb-5 flex flex-wrap items-end justify-between gap-4 pointer-events-none">
              {/* Health & Dash */}
              <div className="glass-panel rounded-2xl p-3.5 border border-white/15 space-y-2 min-w-[220px]">
                <div className="flex items-center justify-between text-xs font-mono-label">
                  <span className="inline-flex items-center gap-1.5 text-white">
                    <Heart className="w-3.5 h-3.5 text-emerald-400" />
                    HP
                  </span>
                  <span className="text-white">
                    {hud.hp} / {hud.maxHp}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-150"
                    style={{
                      width: `${(hud.hp / hud.maxHp) * 100}%`,
                      backgroundColor: hud.hp > 35 ? '#34d399' : '#ff2a4b',
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono-label text-[#cbd5e1]">
                  <span className="inline-flex items-center gap-1">
                    <Zap className={`w-3 h-3 ${hud.dashReady ? 'text-amber-300' : 'text-white/30'}`} />
                    {hud.dashReady ? 'Dash Ready (Space)' : 'Dash Recharging...'}
                  </span>
                  <span className="uppercase inline-flex items-center gap-1 text-white">
                    <Crosshair className="w-3 h-3" style={{ color: 'var(--accent-bright)' }} />
                    {hud.weapon}
                    {hud.weaponTimer > 0 && ` (${hud.weaponTimer}s)`}
                  </span>
                </div>
              </div>

              <div className="hidden md:block glass-panel rounded-xl px-4 py-2 border border-white/10 font-mono-label text-[11px] text-[#cbd5e1]">
                WASD / Arrows: Move · Mouse + Click: Aim & Shoot · Space/Shift: Dash · Esc: Exit
              </div>
            </div>
          )}

          {/* Start Menu Overlay */}
          {hud.phase === 'menu' && (
            <div className="absolute inset-0 z-10 flex items-center justify-center p-4 pointer-events-none">
              <div className="pointer-events-auto glass-panel rounded-3xl p-7 sm:p-9 max-w-md w-full border border-white/15 text-center space-y-6 shadow-2xl">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto text-white"
                  style={{ backgroundColor: 'var(--accent)', boxShadow: '0 0 28px var(--accent-glow)' }}
                >
                  <Gamepad2 className="w-7 h-7" />
                </div>

                <div>
                  <h2 className="font-display font-bold text-3xl text-white">Zombie Survival 3D</h2>
                  <p className="text-sm text-[#94a3b8] mt-2">
                    Wave-based Three.js arena mini-game inspired by Naresh-Khatri/3d-portfolio. Dodge, dash, grab weapon drops, and top the leaderboard!
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono-label text-[#cbd5e1] text-left">
                  <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10">WASD / Arrows → Move</div>
                  <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10">Left Click → Shoot</div>
                  <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10">Space / Shift → Dash</div>
                  <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10">Drops → HP / SMG / Nuke</div>
                </div>

                <button
                  onClick={handleRestart}
                  className="accent-btn w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-sm cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  Start Arena Game
                </button>

                {scores.length > 0 && (
                  <div className="text-left pt-3 border-t border-white/10 space-y-1.5">
                    <div className="font-mono-label text-[10px] uppercase tracking-widest text-amber-300 flex items-center gap-1.5">
                      <Trophy className="w-3.5 h-3.5" />
                      Local High Scores
                    </div>
                    {scores.slice(0, 3).map((s, idx) => (
                      <div key={idx} className="flex justify-between text-xs font-mono-label text-[#cbd5e1]">
                        <span>
                          #{idx + 1} · Wave {s.wave} ({s.kills} kills)
                        </span>
                        <span className="text-white font-semibold">{s.score.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Game Over Overlay */}
          {hud.phase === 'gameover' && (
            <div className="absolute inset-0 z-10 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm">
              <div className="glass-panel rounded-3xl p-7 sm:p-9 max-w-md w-full border border-white/15 text-center space-y-5 shadow-2xl">
                <div className="font-mono-label text-xs uppercase tracking-widest text-rose-400">
                  Arena Overrun
                </div>
                <h2 className="font-display font-bold text-4xl text-white">
                  {hud.score.toLocaleString()} PTS
                </h2>
                <div className="flex justify-center gap-6 text-sm font-mono-label text-[#cbd5e1]">
                  <span>Wave {hud.wave}</span>
                  <span>•</span>
                  <span>{hud.kills} Kills</span>
                </div>

                {scores.length > 0 && (
                  <div className="text-left p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
                    <div className="font-mono-label text-[10px] uppercase tracking-widest text-amber-300 flex items-center gap-1.5 mb-2">
                      <Trophy className="w-3.5 h-3.5" />
                      Top Runs
                    </div>
                    {scores.map((s, idx) => (
                      <div key={idx} className="flex justify-between text-xs font-mono-label text-[#cbd5e1]">
                        <span>
                          #{idx + 1} · W{s.wave} ({s.kills} K)
                        </span>
                        <span className="text-white font-semibold">{s.score.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={handleRestart}
                    className="accent-btn flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Play Again
                  </button>
                  <button
                    onClick={onClose}
                    className="px-5 py-3 rounded-xl glass-panel border border-white/15 text-sm text-white hover:bg-white/10 cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
