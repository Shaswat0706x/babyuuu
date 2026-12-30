import React, { useEffect, useImperativeHandle, useMemo, useRef, useState, forwardRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Player } from './Player';
import {
  BiomeBackdrop,
  BiomeParticles,
  BiomeSegments,
  FantasySky,
  FinalDestination,
  RoadsideAndSkyAmbient,
  TransitionPortalGate,
} from './Track';
import { Obstacles } from './Obstacles';
import { Collectibles } from './Collectibles';
import {
  GAME_CONFIG,
  LANES,
  checkCollectibleCollision,
  checkObstacleCollision,
  createObstacleWave,
} from '../utils/gameLogic';
import { getBiomeConfig, getBiomeForMemoryCount } from '../utils/biomes';
import { audioManager } from '../utils/audioManager';

const SEG_LEN = GAME_CONFIG.segmentLength;
const INITIAL_SEG_COUNT = 7;

function buildInitialSegments(biomeId) {
  const segs = [];
  for (let i = 0; i < INITIAL_SEG_COUNT; i++) {
    segs.push({
      id: i + 1,
      z: 20 - i * SEG_LEN,
      biomeId,
    });
  }
  return segs;
}

/**
 * Dynamic atmospheric fog & lighting that smoothly interpolate between biomes
 * and swell gently with luminous blue mist during a biome portal crossing.
 */
function BiomeAtmosphere({ biomeId, mistIntensity }) {
  const { scene } = useThree();
  const fogRef = useRef();
  const ambRef = useRef();
  const hemiRef = useRef();
  const dirRef = useRef();
  const rimRef = useRef();

  const targets = useMemo(() => {
    const c = getBiomeConfig(biomeId);
    return {
      fogColor: new THREE.Color(c.fogColor),
      fogNear: c.fogNear,
      fogFar: c.fogFar,
      ambColor: new THREE.Color(c.ambientColor),
      ambIntensity: c.ambientIntensity,
      hemiSky: new THREE.Color(c.hemiSky),
      hemiGround: new THREE.Color(c.hemiGround),
      hemiIntensity: c.hemiIntensity,
      dirColor: new THREE.Color(c.dirColor),
      dirIntensity: c.dirIntensity,
      rimColor: new THREE.Color(c.rimColor),
      rimIntensity: c.rimIntensity,
    };
  }, [biomeId]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const k = 1 - Math.exp(-dt * 2.5);

    if (fogRef.current) {
      fogRef.current.color.lerp(targets.fogColor, k);
      // Gently pull fog closer while crossing a biome transition mist gate
      const targetNear = THREE.MathUtils.lerp(targets.fogNear, 8, mistIntensity * 0.72);
      const targetFar = THREE.MathUtils.lerp(targets.fogFar, 42, mistIntensity * 0.72);
      fogRef.current.near = THREE.MathUtils.lerp(fogRef.current.near, targetNear, k);
      fogRef.current.far = THREE.MathUtils.lerp(fogRef.current.far, targetFar, k);
      scene.fog = fogRef.current;
    }
    if (ambRef.current) {
      ambRef.current.color.lerp(targets.ambColor, k);
      ambRef.current.intensity = THREE.MathUtils.lerp(ambRef.current.intensity, targets.ambIntensity, k);
    }
    if (hemiRef.current) {
      hemiRef.current.color.lerp(targets.hemiSky, k);
      hemiRef.current.groundColor.lerp(targets.hemiGround, k);
      hemiRef.current.intensity = THREE.MathUtils.lerp(hemiRef.current.intensity, targets.hemiIntensity, k);
    }
    if (dirRef.current) {
      dirRef.current.color.lerp(targets.dirColor, k);
      dirRef.current.intensity = THREE.MathUtils.lerp(dirRef.current.intensity, targets.dirIntensity, k);
    }
    if (rimRef.current) {
      rimRef.current.color.lerp(targets.rimColor, k);
      rimRef.current.intensity = THREE.MathUtils.lerp(rimRef.current.intensity, targets.rimIntensity, k);
    }
  });

  const initial = getBiomeConfig(biomeId);

  return (
    <>
      <fog ref={fogRef} attach="fog" args={[initial.fogColor, initial.fogNear, initial.fogFar]} />
      <ambientLight ref={ambRef} intensity={initial.ambientIntensity} color={initial.ambientColor} />
      <hemisphereLight
        ref={hemiRef}
        args={[initial.hemiSky, initial.hemiGround, initial.hemiIntensity]}
      />
      <directionalLight
        ref={dirRef}
        position={[12, 22, 14]}
        intensity={initial.dirIntensity}
        color={initial.dirColor}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
      />
      <directionalLight
        ref={rimRef}
        position={[-14, 10, -24]}
        intensity={initial.rimIntensity}
        color={initial.rimColor}
      />
    </>
  );
}

/**
 * Subtle floating heart-shaped celestial lights for the Final Sanctuary Island
 */
function SanctuaryHeartLights() {
  const groupRef = useRef();

  const heartGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.16);
    shape.bezierCurveTo(0, 0.28, -0.2, 0.28, -0.2, 0.1);
    shape.bezierCurveTo(-0.2, -0.08, 0, -0.2, 0, -0.28);
    shape.bezierCurveTo(0, -0.2, 0.2, -0.08, 0.2, 0.1);
    shape.bezierCurveTo(0.2, 0.28, 0, 0.28, 0, 0.16);
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: false });
    g.center();
    return g;
  }, []);

  const items = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        x: ((((i * 53) % 100) / 100) - 0.5) * 14,
        y: 1.5 + ((i * 29) % 100) / 100 * 6,
        z: -4.5 + ((i * 41) % 100) / 100 * 7,
        speed: 0.28 + (i % 3) * 0.1,
        phase: i * 1.1,
        scale: 0.55 + (i % 3) * 0.22,
        color: i % 3 === 0 ? '#a8e6ff' : i % 3 === 1 ? '#ffc9de' : '#ffe9b5',
      })),
    []
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((m, i) => {
      const it = items[i];
      m.position.y = ((it.y + t * it.speed) % 7.5) + 1.2;
      m.position.x = it.x + Math.sin(t * 0.7 + it.phase) * 0.4;
      m.rotation.y = t * 0.65 + it.phase;
    });
  });

  return (
    <group ref={groupRef}>
      {items.map((it, i) => (
        <mesh key={i} geometry={heartGeo} position={[it.x, it.y, it.z]} scale={it.scale}>
          <meshStandardMaterial
            color={it.color}
            emissive={it.color}
            emissiveIntensity={1.25}
            transparent
            opacity={0.85}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Smooth cinematic camera controller tailored for mature anime-fantasy framing
 */
function CameraRig({ screen, playerXRef, shakeRef }) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(0, 2.35, 5.8));
  const lookAtTarget = useRef(new THREE.Vector3(0, 1.35, -0.5));

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = clock.getElapsedTime();

    if (screen === 'menu') {
      targetPos.current.set(Math.sin(t * 0.26) * 0.65, 2.0, 5.4);
      lookAtTarget.current.set(0, 1.28, -2.5);
    } else if (screen === 'characters') {
      targetPos.current.set(Math.sin(t * 0.3) * 0.35, 1.72, 4.3);
      lookAtTarget.current.set(0, 1.18, 0);
    } else if (screen === 'ending') {
      // Cinematic behind-the-couple overlook gazing up at the giant glowing blue sky heart!
      targetPos.current.set(Math.sin(t * 0.18) * 1.1, 2.35, 6.1);
      lookAtTarget.current.set(0, 6.25, -21);
    } else {
      const shakeAmt = shakeRef.current > 0 ? shakeRef.current : 0;
      const sx = shakeAmt > 0 ? (Math.random() - 0.5) * shakeAmt : 0;
      const sy = shakeAmt > 0 ? (Math.random() - 0.5) * shakeAmt : 0;
      targetPos.current.set(playerXRef.current * 0.42 + sx, 3.85 + sy, 6.8);
      lookAtTarget.current.set(playerXRef.current * 0.28, 1.55, -10.5);
    }

    camera.position.lerp(targetPos.current, 1 - Math.exp(-dt * 4.2));
    camera.lookAt(lookAtTarget.current);
  });

  return null;
}

const RunnerWorld = forwardRef(function RunnerWorld(
  {
    screen,
    selectedCharacter,
    memories,
    runId,
    onCollectMemory,
    onProgress,
    onReachEnding,
    onBump,
    onBiomeChange,
    onMistUpdate,
  },
  ref
) {
  const isPlaying = screen === 'playing';
  const partnerCharacter = selectedCharacter === 'girl' ? 'boy' : 'girl';

  const simRef = useRef({
    lane: 1,
    playerX: 0,
    playerY: 0,
    velY: 0,
    isJumping: false,
    landingTimer: 0,
    isSliding: false,
    slideTimer: 0,
    distance: 0,
    speed: GAME_CONFIG.baseSpeed,
    invincibleTimer: 0,
    nextObstacleAt: 34,
    nextMemoryIndex: 0,
    nextMemoryAt: GAME_CONFIG.firstMemoryDistance,
    finalDestinationZ: null,
    footstepTimer: 0,
    footstepToggle: false,
    obstacles: [],
    collectibles: [],
    collectedCount: 0,
    reachedEnding: false,
    // Strict biome & segment management
    nextSegId: INITIAL_SEG_COUNT + 1,
    activeBiomeId: 'city',
    spawningBiomeId: 'city',
    transitionGate: null, // { z, targetBiomeId, crossed }
    mistIntensity: 0,
    segments: buildInitialSegments('city'),
  });

  const playerXRef = useRef(0);
  const shakeRef = useRef(0);
  const lastMistRef = useRef(0);
  const menuSegments = useMemo(() => buildInitialSegments('city'), []);

  const [snapshot, setSnapshot] = useState(() => ({
    distance: 0,
    playerX: 0,
    playerY: 0,
    tiltZ: 0,
    mode: 'idle',
    blink: false,
    activeBiomeId: 'city',
    mistIntensity: 0,
    segments: buildInitialSegments('city'),
    transitionGate: null,
    obstacles: [],
    collectibles: [],
    finalDestinationZ: null,
  }));

  // Clean run reset
  useEffect(() => {
    const initialSegments = buildInitialSegments('city');
    simRef.current = {
      lane: 1,
      playerX: 0,
      playerY: 0,
      velY: 0,
      isJumping: false,
      landingTimer: 0,
      isSliding: false,
      slideTimer: 0,
      distance: 0,
      speed: GAME_CONFIG.baseSpeed,
      invincibleTimer: 0,
      nextObstacleAt: 32,
      nextMemoryIndex: 0,
      nextMemoryAt: GAME_CONFIG.firstMemoryDistance,
      finalDestinationZ: null,
      footstepTimer: 0,
      footstepToggle: false,
      obstacles: [],
      collectibles: [],
      collectedCount: 0,
      reachedEnding: false,
      nextSegId: INITIAL_SEG_COUNT + 1,
      activeBiomeId: 'city',
      spawningBiomeId: 'city',
      transitionGate: null,
      mistIntensity: 0,
      segments: initialSegments,
    };
    playerXRef.current = 0;
    shakeRef.current = 0;
    onProgress?.(0, memories.length);
    onBiomeChange?.('city');
    onMistUpdate?.(0);
  }, [runId, memories.length, onProgress, onBiomeChange, onMistUpdate]);

  const prevScreenRef = useRef(screen);
  useEffect(() => {
    if (prevScreenRef.current === 'memory' && screen === 'playing') {
      simRef.current.invincibleTimer = Math.max(
        simRef.current.invincibleTimer,
        GAME_CONFIG.invincibilityAfterMemory
      );
    }
    prevScreenRef.current = screen;
  }, [screen]);

  useImperativeHandle(ref, () => ({
    moveLeft() {
      const s = simRef.current;
      if (s.lane > 0) {
        s.lane -= 1;
        audioManager.playLaneSwitch();
      }
    },
    moveRight() {
      const s = simRef.current;
      if (s.lane < 2) {
        s.lane += 1;
        audioManager.playLaneSwitch();
      }
    },
    jump() {
      const s = simRef.current;
      if (!s.isJumping) {
        s.isJumping = true;
        s.isSliding = false;
        s.slideTimer = 0;
        s.velY = GAME_CONFIG.jumpVelocity;
        audioManager.playJump();
      }
    },
    slide() {
      const s = simRef.current;
      if (s.isJumping) s.velY = -18;
      s.isSliding = true;
      s.slideTimer = GAME_CONFIG.slideDuration;
      audioManager.playSlide();
    },
  }));

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const s = simRef.current;

    if (shakeRef.current > 0) {
      shakeRef.current = Math.max(0, shakeRef.current - dt * 2.5);
    }

    if (isPlaying && !s.reachedEnding) {
      const targetSpeed = Math.min(
        GAME_CONFIG.maxSpeed,
        GAME_CONFIG.baseSpeed + s.collectedCount * GAME_CONFIG.speedRampPerMemory
      );
      s.speed += (targetSpeed - s.speed) * dt * 1.4;

      const deltaDist = s.speed * dt;
      s.distance += deltaDist;

      if (s.invincibleTimer > 0) {
        s.invincibleTimer = Math.max(0, s.invincibleTimer - dt);
      }

      const targetX = LANES[s.lane];
      s.playerX += (targetX - s.playerX) * Math.min(1, dt * GAME_CONFIG.laneSwitchSpeed);
      playerXRef.current = s.playerX;

      if (s.landingTimer > 0) {
        s.landingTimer = Math.max(0, s.landingTimer - dt);
      }

      if (s.isJumping) {
        s.playerY += s.velY * dt;
        s.velY -= GAME_CONFIG.gravity * dt;
        if (s.playerY <= 0) {
          s.playerY = 0;
          s.velY = 0;
          s.isJumping = false;
          s.landingTimer = 0.16;
        }
      }

      if (s.isSliding) {
        s.slideTimer -= dt;
        if (s.slideTimer <= 0) {
          s.isSliding = false;
          s.slideTimer = 0;
        }
      }

      if (!s.isJumping && !s.isSliding) {
        s.footstepTimer += dt;
        if (s.footstepTimer > 0.28) {
          s.footstepTimer = 0;
          s.footstepToggle = !s.footstepToggle;
          audioManager.playFootstep(s.footstepToggle);
        }
      }

      // ---- 1. Move strictly managed biome-tagged segments ----
      for (const seg of s.segments) {
        seg.z += deltaDist;
      }
      // Drop segments fully behind the camera
      s.segments = s.segments.filter((seg) => seg.z < GAME_CONFIG.trackDespawnBehind + SEG_LEN);

      // Spawn new segments ahead stamped EXCLUSIVELY with s.spawningBiomeId
      let furthestZ = s.segments.reduce((min, seg) => Math.min(min, seg.z), 0);
      while (furthestZ > -GAME_CONFIG.trackVisibleAhead) {
        const nextZ = furthestZ - SEG_LEN;
        s.segments.push({
          id: s.nextSegId++,
          z: nextZ,
          biomeId: s.spawningBiomeId,
        });
        furthestZ = nextZ;
      }

      // ---- 2. Move transition gate & run strict zero-leak biome switch ----
      if (s.transitionGate) {
        s.transitionGate.z += deltaDist;
        const gz = s.transitionGate.z;

        // Smooth atmospheric mist surge as player approaches & glides through gate
        const distFromPlayer = Math.abs(gz);
        const surge = distFromPlayer < 20 ? Math.max(0, 1 - distFromPlayer / 20) : 0;
        s.mistIntensity = THREE.MathUtils.lerp(s.mistIntensity, surge * surge, 0.22);

        // The exact instant the player crosses the portal gate:
        //  1. Switch active biome & backdrop/sky/lighting
        //  2. HARD-PURGE any leftover old-biome segments & obstacles behind/around player
        if (!s.transitionGate.crossed && gz >= 0.4) {
          const nextBiome = s.transitionGate.targetBiomeId;
          s.transitionGate.crossed = true;
          s.activeBiomeId = nextBiome;
          s.spawningBiomeId = nextBiome;

          // Hard purge: remove every previous-biome segment & obstacle ahead/at player
          // (keeps only the tiny trailing sliver behind the camera until gz > 14)
          s.segments = s.segments.filter((seg) => seg.biomeId === nextBiome);
          s.obstacles = s.obstacles.filter((obs) => obs.biomeId === nextBiome);

          onBiomeChange?.(nextBiome);
        }

        // Remove gate & finish mist fade once well behind camera
        if (gz > 14) {
          const active = s.activeBiomeId;
          s.segments = s.segments.filter((seg) => seg.biomeId === active);
          s.obstacles = s.obstacles.filter((obs) => obs.biomeId === active);
          s.transitionGate = null;
          s.mistIntensity = 0;
        }
      } else if (s.mistIntensity > 0.005) {
        s.mistIntensity = Math.max(0, s.mistIntensity - dt * 1.6);
      } else {
        s.mistIntensity = 0;
      }
      if (Math.abs(s.mistIntensity - lastMistRef.current) > 0.015 || (s.mistIntensity === 0 && lastMistRef.current !== 0)) {
        lastMistRef.current = s.mistIntensity;
        onMistUpdate?.(s.mistIntensity);
      }

      // ---- 3. Move obstacles, collectibles, and final destination ----
      for (const obs of s.obstacles) obs.z += deltaDist;
      for (const item of s.collectibles) item.z += deltaDist;
      if (s.finalDestinationZ !== null) s.finalDestinationZ += deltaDist;

      // ---- 4. Spawn next Polaroid memory collectible ----
      if (s.nextMemoryIndex < memories.length && s.distance >= s.nextMemoryAt) {
        const mem = memories[s.nextMemoryIndex];
        const lane = Math.floor(Math.random() * 3);
        const spawnZ = -GAME_CONFIG.trackVisibleAhead + 24;
        s.collectibles.push({
          id: mem.id,
          memory: mem,
          lane,
          x: LANES[lane],
          z: spawnZ,
          collected: false,
        });
        s.nextObstacleAt = Math.max(s.nextObstacleAt, s.distance + 20);
        s.nextMemoryIndex += 1;
        s.nextMemoryAt = s.distance + GAME_CONFIG.memoryIntervalDistance;
      }

      // ---- 5. Spawn obstacles strictly matching s.spawningBiomeId ----
      const gateBlockingSpawns = s.transitionGate && s.transitionGate.z < -26;
      if (
        s.finalDestinationZ === null &&
        !gateBlockingSpawns &&
        s.distance >= s.nextObstacleAt
      ) {
        const difficulty = Math.min(1, s.collectedCount / Math.max(1, memories.length));
        const upcomingCollectible = s.collectibles.find((c) => !c.collected && c.z < -45);
        const forbiddenLane = upcomingCollectible ? upcomingCollectible.lane : null;
        const wave = createObstacleWave(
          -GAME_CONFIG.trackVisibleAhead + 18,
          difficulty,
          forbiddenLane,
          s.spawningBiomeId
        );
        s.obstacles.push(...wave);

        const gap =
          GAME_CONFIG.obstacleSpawnMinGap +
          Math.random() * (GAME_CONFIG.obstacleSpawnMaxGap - GAME_CONFIG.obstacleSpawnMinGap);
        s.nextObstacleAt = s.distance + gap;
      }

      // ---- 6. Check memory pickups & queue seamless biome transitions ----
      for (const item of s.collectibles) {
        if (
          !item.collected &&
          checkCollectibleCollision({
            playerX: s.playerX,
            playerY: s.playerY,
            collectible: item,
          })
        ) {
          item.collected = true;
          s.collectedCount += 1;
          audioManager.playMemoryCollect();
          onProgress?.(s.collectedCount, memories.length);

          // Determine if this memory triggers entry into the next fantasy biome!
          const desiredBiome = getBiomeForMemoryCount(s.collectedCount, memories.length);
          if (desiredBiome !== s.spawningBiomeId && s.collectedCount < memories.length) {
            s.spawningBiomeId = desiredBiome;

            // Place the Portal Mist Gate cleanly at the seam right behind the furthest old segment
            const furthestSegZ = s.segments.reduce((min, seg) => Math.min(min, seg.z), -60);
            const gateZ = furthestSegZ - SEG_LEN / 2;

            s.transitionGate = {
              z: gateZ,
              targetBiomeId: desiredBiome,
              crossed: false,
            };

            // Add the first brand-new biome segment directly behind the portal gate
            s.segments.push({
              id: s.nextSegId++,
              z: furthestSegZ - SEG_LEN,
              biomeId: desiredBiome,
            });

            // Do not spawn any further old-biome obstacles past the portal gate
            s.obstacles = s.obstacles.filter((o) => o.z > gateZ + 6);
            s.nextObstacleAt = Math.max(s.nextObstacleAt, s.distance + 40);
          }

          // When the final memory is collected, reveal the floating sanctuary & castle!
          if (s.collectedCount >= memories.length && s.finalDestinationZ === null) {
            s.finalDestinationZ = -GAME_CONFIG.finalDestinationOffset;
            s.obstacles = s.obstacles.filter((o) => o.z > -16);
          }

          onCollectMemory?.(item.memory);
        }
      }

      // ---- 7. Forgiving obstacle collisions ----
      if (s.invincibleTimer <= 0) {
        for (const obs of s.obstacles) {
          if (
            checkObstacleCollision({
              playerX: s.playerX,
              playerY: s.playerY,
              isSliding: s.isSliding,
              obstacle: obs,
            })
          ) {
            obs.hit = true;
            s.invincibleTimer = GAME_CONFIG.invincibilityAfterHit;
            s.speed = Math.max(GAME_CONFIG.baseSpeed * 0.72, s.speed - 2.4);
            shakeRef.current = 0.45;
            audioManager.playBump();
            onBump?.();
            break;
          }
        }
      }

      // ---- 8. Arrival at Final Destination floating sanctuary island ----
      if (s.finalDestinationZ !== null && s.finalDestinationZ >= -2.2) {
        s.reachedEnding = true;
        s.playerY = 0;
        s.isJumping = false;
        s.isSliding = false;
        s.activeBiomeId = 'sky';
        onBiomeChange?.('sky');
        audioManager.playFinalFanfare();
        onReachEnding?.();
      }

      s.obstacles = s.obstacles.filter((o) => o.z < GAME_CONFIG.trackDespawnBehind);
      s.collectibles = s.collectibles.filter((c) => !c.collected && c.z < GAME_CONFIG.trackDespawnBehind);
    }

    const mode = s.isJumping
      ? 'jumping'
      : s.isSliding
      ? 'sliding'
      : s.landingTimer > 0
      ? 'landing'
      : isPlaying
      ? 'running'
      : 'idle';

    const tiltZ = isPlaying ? Math.max(-0.2, Math.min(0.2, (LANES[s.lane] - s.playerX) * 0.1)) : 0;

    setSnapshot({
      distance: s.distance,
      playerX: s.playerX,
      playerY: s.playerY,
      tiltZ,
      mode,
      blink: isPlaying && s.invincibleTimer > 0,
      activeBiomeId: s.activeBiomeId,
      mistIntensity: s.mistIntensity,
      segments: [...s.segments],
      transitionGate: s.transitionGate ? { ...s.transitionGate } : null,
      obstacles: [...s.obstacles],
      collectibles: [...s.collectibles],
      finalDestinationZ: s.finalDestinationZ,
    });
  });

  const isMenuLike = screen === 'menu' || screen === 'characters';
  const isEnding = screen === 'ending';
  const displayBiome = isEnding ? 'sky' : isMenuLike ? 'city' : snapshot.activeBiomeId;

  return (
    <>
      <BiomeAtmosphere biomeId={displayBiome} mistIntensity={isEnding || isMenuLike ? 0 : snapshot.mistIntensity} />
      <FantasySky biomeId={displayBiome} />
      <BiomeBackdrop biomeId={displayBiome} distance={isMenuLike || isEnding ? 0 : snapshot.distance} />
      <BiomeParticles
        biomeId={displayBiome}
        count={isEnding ? 140 : 110}
      />
      {/* Intentional roadside & sky tiny blue hearts, glowing butterflies, and shooting stars */}
      <RoadsideAndSkyAmbient
        heartCount={displayBiome === 'city' ? 32 : isEnding ? 28 : 22}
        butterflyCount={displayBiome === 'forest' ? 12 : 8}
      />

      <CameraRig screen={screen} playerXRef={playerXRef} shakeRef={shakeRef} />

      {isMenuLike ? (
        <>
          <BiomeSegments segments={menuSegments} />
          {/* Redesigned mature anime-fantasy couple standing together in the Enchanted Blue City */}
          <group>
            <Player
              character="girl"
              mode={screen === 'menu' ? 'wave' : selectedCharacter === 'girl' ? 'celebrate' : 'idle'}
              position={[-0.78, 0.08, 0]}
              rotationY={0.2}
              scale={screen === 'characters' && selectedCharacter === 'girl' ? 1.07 : 1}
            />
            <Player
              character="boy"
              mode={screen === 'menu' ? 'wave' : selectedCharacter === 'boy' ? 'celebrate' : 'idle'}
              position={[0.78, 0.08, 0]}
              rotationY={-0.2}
              scale={screen === 'characters' && selectedCharacter === 'boy' ? 1.07 : 1}
            />
          </group>
        </>
      ) : isEnding ? (
        /* Teleported Sanctuary Overlook: Both characters watching the Giant Blue Sky Heart! */
        <group>
          <FinalDestination z={-1.8} showSkyHeart />
          <SanctuaryHeartLights />
          <Player
            character="girl"
            mode="watching"
            position={[-0.62, 0.19, -0.5]}
            rotationY={Math.PI - 0.14}
          />
          <Player
            character="boy"
            mode="watching"
            position={[0.62, 0.19, -0.5]}
            rotationY={Math.PI + 0.14}
          />
        </group>
      ) : (
        /* Active 4-Biome Fantasy Endless Runner */
        <>
          <BiomeSegments segments={snapshot.segments} />
          {snapshot.transitionGate && (
            <TransitionPortalGate
              z={snapshot.transitionGate.z}
              targetBiomeId={snapshot.transitionGate.targetBiomeId}
            />
          )}
          <Player
            character={selectedCharacter}
            mode={snapshot.mode}
            position={[snapshot.playerX, snapshot.playerY + 0.08, 0]}
            rotationY={Math.PI}
            tiltZ={snapshot.tiltZ}
            blink={snapshot.blink}
          />
          <Obstacles obstacles={snapshot.obstacles} />
          <Collectibles collectibles={snapshot.collectibles} />
          {snapshot.finalDestinationZ !== null && (
            <group>
              <FinalDestination z={snapshot.finalDestinationZ} />
              <SanctuaryHeartLights />
              <Player
                character={partnerCharacter}
                mode="wave"
                position={[0, 0.19, snapshot.finalDestinationZ - 0.5]}
                rotationY={0}
              />
            </group>
          )}
        </>
      )}
    </>
  );
});

export const Game = forwardRef(function Game(props, ref) {
  return (
    <div className="canvas-wrapper">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ fov: 50, near: 0.1, far: 260, position: [0, 2.2, 5.8] }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
        }}
      >
        <RunnerWorld ref={ref} {...props} />
      </Canvas>
    </div>
  );
});
