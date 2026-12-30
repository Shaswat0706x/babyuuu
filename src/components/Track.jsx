import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GAME_CONFIG, LANES } from '../utils/gameLogic';
import { getBiomeConfig } from '../utils/biomes';
import { getProceduralTextures } from '../utils/proceduralTextures';
import { FINAL_MESSAGE } from '../data/memories';

const SEG_LEN = GAME_CONFIG.segmentLength;

/**
 * Dynamically interpolated Fantasy Sky Dome with glowing Moon & Starfield
 */
export function FantasySky({ biomeId }) {
  const matRef = useRef();
  const moonGroupRef = useRef();
  const moonMatRef = useRef();
  const cfg = getBiomeConfig(biomeId);

  const skyUniforms = useMemo(
    () => ({
      topColor: { value: new THREE.Color(cfg.skyTop) },
      midColor: { value: new THREE.Color(cfg.skyMid) },
      horizonColor: { value: new THREE.Color(cfg.skyHorizon) },
      glowColor: { value: new THREE.Color(cfg.skyGlow) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const targets = useMemo(() => {
    const c = getBiomeConfig(biomeId);
    return {
      top: new THREE.Color(c.skyTop),
      mid: new THREE.Color(c.skyMid),
      horizon: new THREE.Color(c.skyHorizon),
      glow: new THREE.Color(c.skyGlow),
      moon: new THREE.Color(c.moonColor),
      moonPos: new THREE.Vector3(...c.moonPos),
      moonScale: c.moonScale,
    };
  }, [biomeId]);

  const starGeo = useMemo(() => {
    const count = 280;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = ((i * 73.13) % 360) * (Math.PI / 180);
      const phi = Math.acos(0.16 + ((i * 19.7) % 100) / 124);
      const r = 175 + (i % 15);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = Math.abs(r * Math.cos(phi)) + 14;
      positions[i * 3 + 2] = -Math.abs(r * Math.sin(phi) * Math.sin(theta)) - 10;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, []);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const k = 1 - Math.exp(-dt * 2.2);
    if (matRef.current) {
      matRef.current.uniforms.topColor.value.lerp(targets.top, k);
      matRef.current.uniforms.midColor.value.lerp(targets.mid, k);
      matRef.current.uniforms.horizonColor.value.lerp(targets.horizon, k);
      matRef.current.uniforms.glowColor.value.lerp(targets.glow, k);
    }
    if (moonGroupRef.current) {
      moonGroupRef.current.position.lerp(targets.moonPos, k);
      const s = THREE.MathUtils.lerp(moonGroupRef.current.scale.x, targets.moonScale, k);
      moonGroupRef.current.scale.setScalar(s);
    }
    if (moonMatRef.current) {
      moonMatRef.current.color.lerp(targets.moon, k);
    }
  });

  return (
    <group>
      <mesh>
        <sphereGeometry args={[215, 32, 24]} />
        <shaderMaterial
          ref={matRef}
          side={THREE.BackSide}
          depthWrite={false}
          uniforms={skyUniforms}
          vertexShader={`
            varying vec3 vWorldPosition;
            void main() {
              vec4 worldPosition = modelMatrix * vec4(position, 1.0);
              vWorldPosition = worldPosition.xyz;
              gl_Position = projectionMatrix * viewMatrix * worldPosition;
            }
          `}
          fragmentShader={`
            uniform vec3 topColor;
            uniform vec3 midColor;
            uniform vec3 horizonColor;
            uniform vec3 glowColor;
            varying vec3 vWorldPosition;
            void main() {
              float h = normalize(vWorldPosition).y;
              vec3 col = mix(glowColor, horizonColor, smoothstep(-0.08, 0.09, h));
              col = mix(col, midColor, smoothstep(0.06, 0.34, h));
              col = mix(col, topColor, smoothstep(0.30, 0.85, h));
              gl_FragColor = vec4(col, 1.0);
            }
          `}
        />
      </mesh>

      {/* Luminous Starfield */}
      <points geometry={starGeo}>
        <pointsMaterial
          color="#eef5ff"
          size={biomeId === 'sky' || biomeId === 'city' ? 1.5 : 1.3}
          transparent
          opacity={biomeId === 'sky' ? 0.96 : 0.86}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {/* Moon + subtle soft atmospheric halo */}
      <group ref={moonGroupRef} position={cfg.moonPos} scale={cfg.moonScale}>
        <mesh>
          <circleGeometry args={[12, 40]} />
          <meshBasicMaterial ref={moonMatRef} color={cfg.moonColor} />
        </mesh>
        <mesh position={[0, 0, -0.5]}>
          <circleGeometry args={[20.5, 40]} />
          <meshBasicMaterial color={cfg.accentGlow} transparent opacity={0.16} />
        </mesh>
        <mesh position={[0, 0, -1]}>
          <circleGeometry args={[34, 40]} />
          <meshBasicMaterial color={cfg.skyHorizon} transparent opacity={0.09} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Subtle magical dust / fireflies biased along the roadsides & upper sky
 * (keeps the central [-4.4, +4.4] running track clean and clear!)
 */
export function BiomeParticles({ biomeId, count = 110 }) {
  const pointsRef = useRef();
  const cfg = getBiomeConfig(biomeId);
  const { glowSprite } = useMemo(() => getProceduralTextures(), []);

  const data = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const inSky = i % 3 === 0;
      const side = i % 2 === 0 ? -1 : 1;
      const x = inSky
        ? (((i * 73.7) % 100) / 100 - 0.5) * 38
        : side * (5.2 + ((i * 29.1) % 100) / 100 * 6.5);
      const y = inSky ? 6.8 + ((i * 31.3) % 100) / 100 * 8.0 : 0.7 + ((i * 31.3) % 100) / 100 * 5.2;
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = -((i * 53.9) % 100) / 100 * 64 + 6;
      phases[i] = i * 0.71;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return { geo, phases };
  }, [count]);

  useFrame(({ clock }, rawDelta) => {
    if (!pointsRef.current) return;
    const t = clock.getElapsedTime();
    const dt = Math.min(rawDelta, 0.05);
    const attr = pointsRef.current.geometry.attributes.position;
    for (let i = 0; i < count; i++) {
      let y = attr.getY(i) + dt * (0.28 + (i % 4) * 0.1);
      if (y > 14.5) y = i % 3 === 0 ? 6.8 : 0.7;
      attr.setY(i, y);
      attr.setX(i, attr.getX(i) + Math.sin(t * 0.75 + data.phases[i]) * dt * 0.16);
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} geometry={data.geo}>
      <pointsMaterial
        map={glowSprite}
        color={cfg.particleColor}
        size={biomeId === 'forest' ? 0.52 : 0.42}
        transparent
        opacity={0.78}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

/**
 * Intentional, elegant Roadside & Sky ambient romantic effects:
 *  - Tiny glowing blue hearts floating strictly along BOTH roadsides & high in the sky
 *    (never cluttering or obstructing the central running lanes!)
 *  - Delicate glowing blue butterflies fluttering near roadside flowers
 *  - Occasional graceful shooting stars gliding across the distant moonlit sky
 */
export function RoadsideAndSkyAmbient({ heartCount = 26, butterflyCount = 8 }) {
  const heartsRef = useRef();
  const butterfliesRef = useRef();
  const starsRef = useRef();

  const heartGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.16);
    shape.bezierCurveTo(0, 0.28, -0.2, 0.28, -0.2, 0.09);
    shape.bezierCurveTo(-0.2, -0.07, 0, -0.19, 0, -0.28);
    shape.bezierCurveTo(0, -0.19, 0.2, -0.07, 0.2, 0.09);
    shape.bezierCurveTo(0.2, 0.28, 0, 0.28, 0, 0.16);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelSize: 0.02,
      bevelThickness: 0.02,
      bevelSegments: 2,
    });
    geo.center();
    return geo;
  }, []);

  const hearts = useMemo(() => {
    const colors = ['#74c5ff', '#9ad9ff', '#c2e8ff', '#9cb4ff', '#6cb2f2'];
    return Array.from({ length: heartCount }, (_, i) => {
      const inSky = i % 3 === 0;
      const side = i % 2 === 0 ? -1 : 1;
      return {
        x: inSky
          ? ((((i * 61.7) % 100) / 100) - 0.5) * 26
          : side * (5.15 + ((i * 23.3) % 100) / 100 * 4.4),
        baseY: inSky ? 7.2 + ((i * 29.9) % 100) / 100 * 5.8 : 1.0 + ((i * 37.7) % 100) / 100 * 3.8,
        z: -((i * 51.3) % 100) / 100 * 52 - 3,
        speed: 0.25 + (i % 4) * 0.08,
        sway: 0.65 + (i % 3) * 0.18,
        phase: i * 0.92,
        scale: inSky ? 0.34 + (i % 3) * 0.12 : 0.28 + (i % 3) * 0.11,
        color: colors[i % colors.length],
        inSky,
      };
    });
  }, [heartCount]);

  const butterflies = useMemo(() => {
    return Array.from({ length: butterflyCount }, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      return {
        x: side * (5.05 + ((i * 31.1) % 100) / 100 * 3.2),
        y: 1.15 + (i % 4) * 0.65,
        z: -6 - i * 6.2,
        phase: i * 1.45,
        color: i % 2 === 0 ? '#9be7ff' : '#c7d8ff',
      };
    });
  }, [butterflyCount]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (heartsRef.current) {
      heartsRef.current.children.forEach((mesh, i) => {
        const h = hearts[i];
        const range = h.inSky ? 6.2 : 4.2;
        const minY = h.inSky ? 7.0 : 0.9;
        mesh.position.y = minY + ((h.baseY - minY + t * h.speed) % range);
        mesh.position.x = h.x + Math.sin(t * h.sway + h.phase) * 0.38;
        mesh.rotation.y = t * 0.85 + h.phase;
        mesh.rotation.z = Math.sin(t * 1.3 + h.phase) * 0.14;
      });
    }

    if (butterfliesRef.current) {
      butterfliesRef.current.children.forEach((grp, i) => {
        const b = butterflies[i];
        grp.position.x = b.x + Math.sin(t * 1.1 + b.phase) * 0.55;
        grp.position.y = b.y + Math.sin(t * 2.1 + b.phase) * 0.35;
        const flap = Math.sin(t * 14 + b.phase) * 0.9;
        if (grp.children[0]) grp.children[0].rotation.y = flap;
        if (grp.children[1]) grp.children[1].rotation.y = -flap;
      });
    }

    if (starsRef.current) {
      starsRef.current.children.forEach((streak, i) => {
        const cycle = (t * 0.22 + i * 0.48) % 1;
        if (cycle < 0.18) {
          const p = cycle / 0.18;
          streak.visible = true;
          streak.position.x = -46 + i * 38 + p * 34;
          streak.position.y = 36 + i * 5 - p * 18;
          streak.material.opacity = Math.sin(p * Math.PI) * 0.85;
        } else {
          streak.visible = false;
        }
      });
    }
  });

  return (
    <group>
      {/* Roadside & sky tiny glowing blue hearts */}
      <group ref={heartsRef}>
        {hearts.map((h, i) => (
          <mesh key={i} geometry={heartGeo} position={[h.x, h.baseY, h.z]} scale={h.scale}>
            <meshStandardMaterial
              color={h.color}
              emissive={h.color}
              emissiveIntensity={0.92}
              roughness={0.2}
              transparent
              opacity={0.86}
            />
          </mesh>
        ))}
      </group>

      {/* Delicate glowing blue roadside butterflies */}
      <group ref={butterfliesRef}>
        {butterflies.map((b, i) => (
          <group key={i} position={[b.x, b.y, b.z]}>
            <mesh position={[-0.08, 0, 0]} rotation={[0, 0, 0.2]}>
              <circleGeometry args={[0.1, 8]} />
              <meshBasicMaterial color={b.color} transparent opacity={0.85} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0.08, 0, 0]} rotation={[0, 0, -0.2]}>
              <circleGeometry args={[0.1, 8]} />
              <meshBasicMaterial color={b.color} transparent opacity={0.85} side={THREE.DoubleSide} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Occasional graceful shooting stars across the distant sky */}
      <group ref={starsRef}>
        {[0, 1].map((i) => (
          <mesh key={i} position={[-25, 34, -124]} rotation={[0, 0, -0.48]}>
            <boxGeometry args={[7.5, 0.14, 0.14]} />
            <meshBasicMaterial color="#e8f6ff" transparent opacity={0} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * Shared cached CanvasTexture for the glowing "I loveeeee youuuuuu babyuuu" trackside signs.
 */
let cachedLoveSignTex = null;
function getLoveSignTexture() {
  if (cachedLoveSignTex) return cachedLoveSignTex;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 1024, 256);
  bg.addColorStop(0, '#0f2859');
  bg.addColorStop(0.5, '#193d7d');
  bg.addColorStop(1, '#0f2859');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(14, 14, 996, 228, 42);
  ctx.fill();

  ctx.strokeStyle = '#9cd9ff';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.roundRect(18, 18, 988, 220, 38);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(220, 244, 255, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(32, 32, 960, 192, 28);
  ctx.stroke();

  ctx.fillStyle = '#9be2ff';
  ctx.font = 'bold 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('💙', 88, 128);
  ctx.fillText('💙', 936, 128);

  ctx.fillStyle = '#dff4ff';
  ctx.font = '24px sans-serif';
  ctx.fillText('✦', 165, 62);
  ctx.fillText('✦', 858, 62);
  ctx.fillText('✧', 200, 198);
  ctx.fillText('✧', 824, 198);

  ctx.save();
  ctx.shadowColor = '#66c7ff';
  ctx.shadowBlur = 22;
  ctx.fillStyle = '#f2faff';
  ctx.font = '700 54px "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif';
  ctx.fillText('I loveeeee youuuuuu babyuuu', 512, 130);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedLoveSignTex = tex;
  return tex;
}

function LoveBannerSign({ side = 'left', z = 0 }) {
  const tex = useMemo(() => getLoveSignTexture(), []);
  const x = side === 'left' ? -6.55 : 6.55;
  const rotY = side === 'left' ? 0.5 : -0.5;

  return (
    <group position={[x, 0, z]} rotation={[0, rotY, 0]}>
      {[-1.75, 1.75].map((px, i) => (
        <mesh key={i} position={[px, 1.55, 0]}>
          <cylinderGeometry args={[0.055, 0.08, 3.1, 8]} />
          <meshStandardMaterial color="#8cb4db" roughness={0.42} metalness={0.55} />
        </mesh>
      ))}
      <mesh position={[0, 3.05, 0]}>
        <boxGeometry args={[4.55, 1.24, 0.14]} />
        <meshStandardMaterial
          color="#1e4687"
          emissive="#4da6ff"
          emissiveIntensity={0.34}
          roughness={0.35}
        />
      </mesh>
      <mesh position={[0, 3.05, 0.08]}>
        <planeGeometry args={[4.38, 1.1]} />
        <meshBasicMaterial map={tex} />
      </mesh>
      <mesh position={[0, 3.05, -0.08]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[4.38, 1.1]} />
        <meshBasicMaterial map={tex} />
      </mesh>
      <mesh position={[0, 3.88, 0]}>
        <octahedronGeometry args={[0.16, 0]} />
        <meshStandardMaterial color="#d4f4ff" emissive="#64c8ff" emissiveIntensity={1.65} />
      </mesh>
    </group>
  );
}

/**
 * Reusable distant silhouette castle (used in Enchanted Kingdom & Celestial Sky)
 */
function DistantCastle({ position = [0, 0, -108], scale = 1 }) {
  const { roofMap } = useMemo(() => getProceduralTextures(), []);
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 7, 0]}>
        <boxGeometry args={[12, 14, 9]} />
        <meshStandardMaterial color="#586f96" roughness={0.78} />
      </mesh>
      <mesh position={[0, 17, 0]}>
        <cylinderGeometry args={[2.2, 2.8, 12, 12]} />
        <meshStandardMaterial color="#7089b3" roughness={0.7} />
      </mesh>
      <mesh position={[0, 26.2, 0]}>
        <coneGeometry args={[3.0, 7.8, 12]} />
        <meshStandardMaterial map={roofMap} color="#2e589e" roughness={0.48} />
      </mesh>
      {[-7.2, 7.2].map((tx, i) => (
        <group key={i} position={[tx, 0, 1.2]}>
          <mesh position={[0, 8.5, 0]}>
            <cylinderGeometry args={[1.6, 2.1, 16, 10]} />
            <meshStandardMaterial color="#6078a1" roughness={0.74} />
          </mesh>
          <mesh position={[0, 19.2, 0]}>
            <coneGeometry args={[2.3, 6.2, 10]} />
            <meshStandardMaterial map={roofMap} color="#284d8c" roughness={0.48} />
          </mesh>
          <mesh position={[0, 11.5, 1.65]}>
            <boxGeometry args={[0.7, 2.0, 0.15]} />
            <meshBasicMaterial color="#ffe4a3" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Strictly active-biome distant background (zero stale scenery overlap!)
 */
export function BiomeBackdrop({ biomeId, distance = 0 }) {
  const { waterMap } = useMemo(() => getProceduralTextures(), []);
  const waterMatRef = useRef();

  useFrame((_, rawDelta) => {
    if (biomeId === 'ocean' && waterMatRef.current) {
      waterMap.offset.y -= Math.min(rawDelta, 0.05) * 0.22;
      waterMap.offset.x = Math.sin(distance * 0.02) * 0.08;
    }
  });

  if (biomeId === 'city') {
    return (
      <group>
        {/* Layered atmospheric mountain range framing the kingdom */}
        {[
          { x: -64, h: 38, r: 38, z: -102, c: '#1f3661' },
          { x: -28, h: 44, r: 34, z: -116, c: '#274275' },
          { x: 28, h: 42, r: 36, z: -114, c: '#223b6b' },
          { x: 64, h: 36, r: 36, z: -100, c: '#1a2f57' },
        ].map((m, i) => (
          <mesh key={i} position={[m.x, m.h / 2 - 4, m.z]}>
            <coneGeometry args={[m.r, m.h, 8]} />
            <meshStandardMaterial color={m.c} roughness={0.96} />
          </mesh>
        ))}
        {/* Majestic kingdom castle silhouette beneath the moon */}
        <DistantCastle position={[-12, 2, -108]} scale={1.15} />
        {/* Soft drifting evening clouds */}
        {[-32, 8, 36].map((cx, i) => (
          <group key={i} position={[cx, 23 + (i % 2) * 4, -88 - i * 8]} scale={[2.7, 0.72, 1]}>
            <mesh>
              <sphereGeometry args={[4.4, 14, 12]} />
              <meshBasicMaterial color="#7da8e0" transparent opacity={0.2} />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  if (biomeId === 'ocean') {
    return (
      <group>
        {/* Vast deep-blue moonlit ocean with crisp silver reflections */}
        <mesh position={[0, -2.6, -54]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[290, 250]} />
          <meshStandardMaterial
            ref={waterMatRef}
            map={waterMap}
            color="#1c527f"
            roughness={0.2}
            metalness={0.62}
            emissive="#0b2442"
            emissiveIntensity={0.32}
          />
        </mesh>

        {/* Shimmering moonlight reflection ribbon on water */}
        <mesh position={[0, -2.52, -72]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[20, 130]} />
          <meshBasicMaterial color="#b4e6ff" transparent opacity={0.2} />
        </mesh>
        <mesh position={[0, -2.5, -80]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[7.5, 120]} />
          <meshBasicMaterial color="#eefaff" transparent opacity={0.32} />
        </mesh>

        {/* Distant coastal mountain islands with fantasy beacon tower */}
        <group position={[-44, -2.2, -80]}>
          <mesh position={[0, 4.5, 0]}>
            <coneGeometry args={[20, 16, 8]} />
            <meshStandardMaterial color="#183454" roughness={0.92} />
          </mesh>
          <mesh position={[5, 11.2, 2]}>
            <cylinderGeometry args={[0.9, 1.45, 7.5, 8]} />
            <meshStandardMaterial color="#d4e2f0" roughness={0.6} />
          </mesh>
          <mesh position={[5, 15.2, 2]}>
            <sphereGeometry args={[0.85, 10, 10]} />
            <meshBasicMaterial color="#fff3bd" />
          </mesh>
        </group>
        <group position={[48, -2.2, -94]}>
          <mesh position={[0, 6, 0]}>
            <coneGeometry args={[24, 20, 8]} />
            <meshStandardMaterial color="#142d4a" roughness={0.92} />
          </mesh>
          <mesh position={[-5, 9.5, 4]}>
            <sphereGeometry args={[0.65, 10, 10]} />
            <meshBasicMaterial color="#80edff" />
          </mesh>
        </group>
      </group>
    );
  }

  if (biomeId === 'forest') {
    return (
      <group>
        {/* Layered misty forested mountain ridges */}
        {[
          { x: -52, h: 40, r: 32, z: -88, c: '#1c3e47' },
          { x: -18, h: 36, r: 28, z: -100, c: '#234c57' },
          { x: 22, h: 42, r: 34, z: -98, c: '#1b3c45' },
          { x: 56, h: 38, r: 32, z: -86, c: '#16333b' },
        ].map((m, i) => (
          <mesh key={i} position={[m.x, m.h / 2 - 4, m.z]}>
            <coneGeometry args={[m.r, m.h, 8]} />
            <meshStandardMaterial color={m.c} roughness={0.95} />
          </mesh>
        ))}

        {/* Soft shafts of silver moonlight filtering across the forest */}
        {[-12, -2, 8].map((rx, i) => (
          <mesh key={i} position={[rx, 11.5, -34 - i * 14]} rotation={[0.1, 0, -0.32]}>
            <planeGeometry args={[5.5, 30]} />
            <meshBasicMaterial
              color="#b4f5ec"
              transparent
              opacity={0.08}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>
    );
  }

  // BIOME 4: The Celestial Sky backdrop
  return (
    <group>
      {/* Massive multi-depth luminous cloud banks below */}
      {[
        { x: -24, y: -11, z: -42, sx: 2.8, sy: 0.72 },
        { x: 28, y: -12, z: -60, sx: 3.3, sy: 0.82 },
        { x: 0, y: -14, z: -82, sx: 4.8, sy: 0.92 },
        { x: -42, y: -8, z: -90, sx: 3.2, sy: 0.78 },
        { x: 42, y: -9, z: -96, sx: 3.1, sy: 0.82 },
      ].map((c, i) => (
        <mesh key={i} position={[c.x, c.y, c.z]} scale={[c.sx, c.sy, 1.4]}>
          <sphereGeometry args={[9.2, 16, 12]} />
          <meshStandardMaterial color="#dce8ff" emissive="#4a6fa5" emissiveIntensity={0.28} roughness={0.95} />
        </mesh>
      ))}

      {/* Distant floating castle island soaring above the clouds */}
      <DistantCastle position={[0, 7, -112]} scale={1.1} />

      {/* Distant floating islands with luminous waterfalls */}
      {[
        { x: -36, y: 5, z: -74, s: 1.3 },
        { x: 38, y: 8, z: -88, s: 1.45 },
      ].map((isl, i) => (
        <group key={i} position={[isl.x, isl.y, isl.z]} scale={isl.s}>
          <mesh position={[0, -3.5, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[6.8, 9.4, 8]} />
            <meshStandardMaterial color="#495b85" roughness={0.88} />
          </mesh>
          <mesh position={[0, 1.0, 0]}>
            <cylinderGeometry args={[6.9, 6.4, 1.2, 12]} />
            <meshStandardMaterial color="#679799" roughness={0.82} />
          </mesh>
          <mesh position={[i === 0 ? 4.2 : -4.2, -7.8, 0]}>
            <boxGeometry args={[1.6, 18, 0.35]} />
            <meshBasicMaterial color="#a6ebff" transparent opacity={0.48} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Shared carved stone / marble three-lane roadway base
 */
function PathwayDeck({ biomeId }) {
  const cfg = getBiomeConfig(biomeId);
  const { stoneMap, stoneBump, woodMap } = useMemo(() => getProceduralTextures(), []);
  const isWood = biomeId === 'ocean';

  return (
    <group>
      <mesh position={[0, -0.06, 0]} receiveShadow>
        <boxGeometry args={[8.8, 0.24, SEG_LEN + 0.12]} />
        <meshStandardMaterial
          map={isWood ? woodMap : stoneMap}
          bumpMap={isWood ? undefined : stoneBump}
          bumpScale={isWood ? 0 : 0.045}
          color={cfg.pathColor}
          roughness={isWood ? 0.68 : 0.72}
          metalness={biomeId === 'sky' ? 0.12 : 0.04}
        />
      </mesh>

      <mesh position={[0, 0.065, 0]} receiveShadow>
        <boxGeometry args={[2.15, 0.02, SEG_LEN + 0.06]} />
        <meshStandardMaterial
          map={isWood ? woodMap : stoneMap}
          color={cfg.pathCenterColor}
          roughness={0.62}
        />
      </mesh>

      {/* Delicate luminous lane dividers */}
      <mesh position={[-1.225, 0.08, 0]}>
        <boxGeometry args={[0.06, 0.018, SEG_LEN]} />
        <meshStandardMaterial
          color={cfg.inlayColor}
          emissive={cfg.inlayColor}
          emissiveIntensity={0.6}
          roughness={0.25}
        />
      </mesh>
      <mesh position={[1.225, 0.08, 0]}>
        <boxGeometry args={[0.06, 0.018, SEG_LEN]} />
        <meshStandardMaterial
          color={cfg.inlayColor}
          emissive={cfg.inlayColor}
          emissiveIntensity={0.6}
          roughness={0.25}
        />
      </mesh>

      {/* Carved stone balustrades / curbs */}
      {[-4.55, 4.55].map((cx, i) => (
        <mesh key={i} position={[cx, 0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.58, 0.56, SEG_LEN + 0.12]} />
          <meshStandardMaterial color={cfg.curbColor} roughness={0.65} metalness={0.1} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Roadside glowing blue flowerbed cluster
 */
function FlowerGarden({ x, z, color = '#72dcff' }) {
  return (
    <group position={[x, 0.08, z]}>
      {/* Low mossy stone garden planter / grass mound */}
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.72, 0.86, 0.18, 10]} />
        <meshStandardMaterial color="#2a4f52" roughness={0.9} />
      </mesh>
      {[
        [-0.32, 0.22, -0.18],
        [0.24, 0.26, -0.22],
        [0.0, 0.24, 0.22],
        [-0.25, 0.2, 0.28],
        [0.34, 0.22, 0.18],
      ].map(([fx, fy, fz], i) => (
        <mesh key={i} position={[fx, fy, fz]}>
          <dodecahedronGeometry args={[0.14 + (i % 2) * 0.04, 0]} />
          <meshStandardMaterial
            color="#daf7ff"
            emissive={color}
            emissiveIntensity={1.15}
            roughness={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Tall ornate wrought-iron fantasy streetlight with floating glowing lantern
 */
function FantasyLamp({ x, z, color = '#76ccff' }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.16, 0.23, 0.84, 8]} />
        <meshStandardMaterial color="#3c4f73" roughness={0.5} metalness={0.45} />
      </mesh>
      <mesh position={[0, 2.15, 0]}>
        <cylinderGeometry args={[0.055, 0.09, 3.1, 8]} />
        <meshStandardMaterial color="#2b3752" roughness={0.42} metalness={0.65} />
      </mesh>
      <mesh position={[0, 3.82, 0]}>
        <octahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial
          color="#edf8ff"
          emissive={color}
          emissiveIntensity={1.55}
          roughness={0.15}
        />
      </mesh>
      <mesh position={[0, 4.12, 0]}>
        <coneGeometry args={[0.22, 0.28, 6]} />
        <meshStandardMaterial color="#c9b485" roughness={0.38} metalness={0.78} />
      </mesh>
    </group>
  );
}

/**
 * Refined detailed fantasy tree (sculpted trunk + multi-cluster organic foliage)
 */
function DetailedFantasyTree({ x, z, scale = 1, leafColor = '#285e6b', tipColor = '#3f8a96' }) {
  const { barkMap } = useMemo(() => getProceduralTextures(), []);
  return (
    <group position={[x, 0, z]} scale={scale}>
      <mesh position={[0, 2.8, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.56, 5.6, 8]} />
        <meshStandardMaterial map={barkMap} roughness={0.9} />
      </mesh>
      <mesh position={[0, 5.8, 0]} castShadow>
        <dodecahedronGeometry args={[2.35, 1]} />
        <meshStandardMaterial color={leafColor} roughness={0.82} />
      </mesh>
      <mesh position={[1.1, 6.6, 0.5]} castShadow>
        <dodecahedronGeometry args={[1.55, 1]} />
        <meshStandardMaterial color={tipColor} roughness={0.8} />
      </mesh>
      <mesh position={[-1.0, 6.9, -0.4]} castShadow>
        <dodecahedronGeometry args={[1.65, 1]} />
        <meshStandardMaterial color={tipColor} roughness={0.8} />
      </mesh>
      <mesh position={[0, 7.9, 0.2]}>
        <dodecahedronGeometry args={[1.45, 1]} />
        <meshStandardMaterial color={tipColor} roughness={0.78} />
      </mesh>
    </group>
  );
}

/**
 * BIOME 1 — The Enchanted Kingdom
 * European-inspired fantasy stone buildings, blue slate roofs, decorative spires,
 * flower gardens, lanterns, evening light, & "I loveeeee youuuuuu babyuuu" signs!
 */
function CitySegment({ segSeed }) {
  const { facadeMap, roofMap } = useMemo(() => getProceduralTextures(), []);

  return (
    <group>
      <mesh position={[0, -0.24, 0]} receiveShadow>
        <boxGeometry args={[92, 0.24, SEG_LEN + 0.12]} />
        <meshStandardMaterial color="#25385c" roughness={0.88} />
      </mesh>
      <PathwayDeck biomeId="city" />

      {/* European-inspired stone fantasy buildings with slate-blue roofs & turrets */}
      {[
        { x: -12.8, z: -6.2, w: 6.4, h: 8.6 + (segSeed % 3) * 1.8, d: 9.0, turret: true },
        { x: -13.2, z: 6.6, w: 6.8, h: 9.4 + ((segSeed + 1) % 3) * 1.8, d: 8.6, turret: false },
        { x: 12.8, z: -6.2, w: 6.4, h: 9.0 + ((segSeed + 2) % 3) * 1.8, d: 9.0, turret: false },
        { x: 13.2, z: 6.6, w: 6.8, h: 8.2 + (segSeed % 3) * 1.8, d: 8.6, turret: true },
      ].map((b, i) => (
        <group key={i} position={[b.x, 0, b.z]}>
          {/* Carved stone foundation */}
          <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
            <boxGeometry args={[b.w + 0.4, 1.8, b.d + 0.4]} />
            <meshStandardMaterial color="#465b82" roughness={0.78} />
          </mesh>
          {/* Detailed facade with arched warm windows */}
          <mesh position={[0, b.h / 2 + 1.2, 0]} castShadow receiveShadow>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshStandardMaterial map={facadeMap} color="#d4dfef" roughness={0.68} />
          </mesh>
          {/* Steep slate-blue fantasy roof */}
          <mesh position={[0, b.h + 2.9, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[b.w * 0.8, 3.8, 4]} />
            <meshStandardMaterial map={roofMap} color="#3b6cb5" roughness={0.48} metalness={0.16} />
          </mesh>
          {/* Slender decorative corner turret */}
          {b.turret && (
            <group position={[b.x < 0 ? b.w / 2 - 0.45 : -b.w / 2 + 0.45, 0, 0]}>
              <mesh position={[0, b.h * 0.58 + 1, 0]}>
                <cylinderGeometry args={[0.92, 1.12, b.h * 0.85, 10]} />
                <meshStandardMaterial color="#cbd7eb" roughness={0.68} />
              </mesh>
              <mesh position={[0, b.h + 2.5, 0]}>
                <coneGeometry args={[1.22, 3.6, 10]} />
                <meshStandardMaterial map={roofMap} color="#2e5ca3" roughness={0.46} />
              </mesh>
            </group>
          )}
        </group>
      ))}

      {/* "I loveeeee youuuuuu babyuuu" glowing banners on BOTH sides */}
      <LoveBannerSign side="left" z={-4.5} />
      <LoveBannerSign side="right" z={-4.5} />

      {/* Roadside glowing blue flower gardens & detailed trees */}
      <FlowerGarden x={-5.65} z={4.0} color="#68d2ff" />
      <FlowerGarden x={5.65} z={4.0} color="#68d2ff" />
      <DetailedFantasyTree x={-7.8} z={9.2} scale={0.78} leafColor="#2b5a69" tipColor="#448294" />
      <DetailedFantasyTree x={7.8} z={9.2} scale={0.78} leafColor="#2b5a69" tipColor="#448294" />

      {/* Tall ornate streetlights & floating lanterns */}
      <FantasyLamp x={-4.65} z={6.5} color="#ffdfa3" />
      <FantasyLamp x={4.65} z={6.5} color="#ffdfa3" />
      <FantasyLamp x={-4.65} z={-10.5} color="#76ccff" />
      <FantasyLamp x={4.65} z={-10.5} color="#76ccff" />

      {/* Elegant stone arch bridge spanning the kingdom boulevard */}
      {segSeed % 2 === 0 && (
        <group position={[0, 0, 0]}>
          <mesh position={[-4.68, 3.4, 0]} castShadow>
            <boxGeometry args={[0.64, 6.8, 0.84]} />
            <meshStandardMaterial color="#586f99" roughness={0.62} />
          </mesh>
          <mesh position={[4.68, 3.4, 0]} castShadow>
            <boxGeometry args={[0.64, 6.8, 0.84]} />
            <meshStandardMaterial color="#586f99" roughness={0.62} />
          </mesh>
          <mesh position={[0, 6.8, 0]}>
            <torusGeometry args={[4.68, 0.3, 12, 36, Math.PI]} />
            <meshStandardMaterial color="#6b85b3" roughness={0.56} />
          </mesh>
          {/* Floating lanterns along arch */}
          {[-2.8, 0, 2.8].map((lx, i) => (
            <mesh key={i} position={[lx, 7.6 + (i === 1 ? 1.0 : 0), 0.3]}>
              <cylinderGeometry args={[0.18, 0.14, 0.32, 8]} />
              <meshStandardMaterial color="#fff3d1" emissive="#ffd166" emissiveIntensity={1.4} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

/**
 * BIOME 2 — The Moonlit Ocean
 * Long elegant stone bridge over shimmering water, glowing blue flowers,
 * coastal fantasy towers & floating lanterns.
 */
function OceanSegment({ segSeed }) {
  return (
    <group>
      <PathwayDeck biomeId="ocean" />

      {/* Stone bridge piers descending into the ocean */}
      {[-9, 9].map((pz, i) => (
        <group key={i} position={[0, -1.6, pz]}>
          <mesh position={[-4.4, 0, 0]}>
            <cylinderGeometry args={[0.68, 0.88, 3.4, 10]} />
            <meshStandardMaterial color="#3c526e" roughness={0.78} />
          </mesh>
          <mesh position={[4.4, 0, 0]}>
            <cylinderGeometry args={[0.68, 0.88, 3.4, 10]} />
            <meshStandardMaterial color="#3c526e" roughness={0.78} />
          </mesh>
        </group>
      ))}

      {/* Ornate stone balustrades & roadside glowing blue flowers */}
      {[-9, -3, 3, 9].map((pz, i) => (
        <group key={i}>
          {[-4.6, 4.6].map((px, j) => (
            <group key={j} position={[px, 0.5, pz]}>
              <mesh position={[0, 0.42, 0]} castShadow>
                <boxGeometry args={[0.38, 0.85, 0.38]} />
                <meshStandardMaterial color="#506887" roughness={0.62} />
              </mesh>
              <mesh position={[0, 0.98, 0]}>
                <octahedronGeometry args={[0.15, 0]} />
                <meshStandardMaterial color="#ccf6ff" emissive="#58d5e8" emissiveIntensity={1.45} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
      <FlowerGarden x={-5.35} z={0} color="#68e0f5" />
      <FlowerGarden x={5.35} z={0} color="#68e0f5" />

      {/* Floating paper lanterns bobbing above the waves & sky */}
      {[
        { x: -8.2, y: -1.75, z: -5 },
        { x: -12.8, y: 2.5, z: 4 },
        { x: 8.8, y: -1.75, z: 6 },
        { x: 13.4, y: 3.3, z: -7 },
      ].map((l, i) => (
        <group key={i} position={[l.x, l.y + (segSeed % 2) * 0.4, l.z]}>
          <mesh>
            <cylinderGeometry args={[0.36, 0.28, 0.52, 8]} />
            <meshStandardMaterial color="#fff6db" emissive="#ffd175" emissiveIntensity={1.4} />
          </mesh>
        </group>
      ))}

      {segSeed % 2 === 0 && (
        <group>
          <FantasyLamp x={-4.65} z={0} color="#66e0f0" />
          <FantasyLamp x={4.65} z={0} color="#66e0f0" />
        </group>
      )}
    </group>
  );
}

/**
 * BIOME 3 — The Enchanted Forest
 * Tall detailed trees, lush vegetation, glowing blue flowers, small streams,
 * mossy stone formations & cascading waterfalls.
 */
function ForestSegment({ segSeed }) {
  return (
    <group>
      <mesh position={[0, -0.22, 0]} receiveShadow>
        <boxGeometry args={[92, 0.24, SEG_LEN + 0.12]} />
        <meshStandardMaterial color="#1d3838" roughness={0.94} />
      </mesh>
      <PathwayDeck biomeId="forest" />

      {/* Tall detailed fantasy trees */}
      <DetailedFantasyTree x={-7.6} z={-7.0} scale={1.12} leafColor="#20525e" tipColor="#357a85" />
      <DetailedFantasyTree x={-10.2} z={4.8} scale={1.34} leafColor="#1d4a54" tipColor="#32737c" />
      <DetailedFantasyTree x={7.6} z={6.0} scale={1.18} leafColor="#20525e" tipColor="#357a85" />
      <DetailedFantasyTree x={10.1} z={-5.2} scale={1.38} leafColor="#1d4a54" tipColor="#32737c" />

      {/* Glowing blue flower clusters & mossy natural boulders along roadside */}
      <FlowerGarden x={-5.55} z={-6.5} color="#5ce1d6" />
      <FlowerGarden x={5.55} z={-1.5} color="#5ce1d6" />
      <FlowerGarden x={-5.55} z={4.5} color="#7ce8ff" />
      <FlowerGarden x={5.55} z={8.0} color="#7ce8ff" />

      {/* Small serene shimmering forest stream ribbon beside path */}
      <mesh position={[segSeed % 2 === 0 ? -6.9 : 6.9, -0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.65, SEG_LEN]} />
        <meshStandardMaterial
          color="#4cc9c9"
          emissive="#25808a"
          emissiveIntensity={0.45}
          roughness={0.22}
          metalness={0.45}
        />
      </mesh>

      {/* Distant misty rock cliff waterfall */}
      {segSeed % 2 === 0 && (
        <group position={[segSeed % 4 === 0 ? -16 : 16, 0, 0]}>
          <mesh position={[0, 5.8, 0]}>
            <boxGeometry args={[7, 11.6, 10]} />
            <meshStandardMaterial color="#2a4047" roughness={0.94} />
          </mesh>
          <mesh position={[segSeed % 4 === 0 ? 3.55 : -3.55, 5.5, 0]}>
            <boxGeometry args={[0.24, 11, 3.4]} />
            <meshBasicMaterial color="#9ef0f0" transparent opacity={0.62} />
          </mesh>
          <mesh position={[segSeed % 4 === 0 ? 4.8 : -4.8, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[3.8, 16]} />
            <meshBasicMaterial color="#a8f5ec" transparent opacity={0.36} />
          </mesh>
        </group>
      )}
    </group>
  );
}

/**
 * BIOME 4 — The Celestial Sky
 * Floating sanctuary causeway, mossy floating islands with glowing waterfalls,
 * glowing blue flowers & ancient marble colonnades.
 */
function SkySegment({ segSeed }) {
  return (
    <group>
      <PathwayDeck biomeId="sky" />

      {/* Ornate marble colonnade pillars */}
      {[-8, 8].map((pz, i) => (
        <group key={i}>
          {[-4.65, 4.65].map((px, j) => (
            <group key={j} position={[px, 0.45, pz]}>
              <mesh position={[0, 1.85, 0]} castShadow>
                <cylinderGeometry args={[0.26, 0.34, 3.7, 12]} />
                <meshStandardMaterial color="#e8eef8" roughness={0.44} metalness={0.12} />
              </mesh>
              <mesh position={[0, 3.8, 0]}>
                <boxGeometry args={[0.74, 0.24, 0.74]} />
                <meshStandardMaterial color="#d4b47c" roughness={0.34} metalness={0.8} />
              </mesh>
              <mesh position={[0, 4.38, 0]}>
                <octahedronGeometry args={[0.22, 0]} />
                <meshStandardMaterial color="#d9f4ff" emissive="#80d4ff" emissiveIntensity={1.65} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
      <FlowerGarden x={-5.3} z={0} color="#94dbff" />
      <FlowerGarden x={5.3} z={0} color="#94dbff" />

      {/* Detailed flanking floating islands with trees & glowing waterfalls */}
      {[
        { x: -12.0, y: 1.6 + (segSeed % 2) * 1.4, z: -4, s: 1.05 },
        { x: 12.2, y: 2.2 - (segSeed % 2) * 1.2, z: 4, s: 0.96 },
      ].map((isl, i) => (
        <group key={i} position={[isl.x, isl.y, isl.z]} scale={isl.s}>
          <mesh position={[0, -2.1, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[3.4, 5.2, 8]} />
            <meshStandardMaterial color="#55668f" roughness={0.86} />
          </mesh>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[3.5, 3.2, 0.6, 10]} />
            <meshStandardMaterial color="#7da8ac" roughness={0.78} />
          </mesh>
          <DetailedFantasyTree x={0} z={0} scale={0.45} leafColor="#4b88ad" tipColor="#87ceeb" />
          <mesh position={[i === 0 ? 2.5 : -2.5, -4.6, 0]}>
            <boxGeometry args={[0.92, 9.4, 0.25]} />
            <meshBasicMaterial color="#b0e6ff" transparent opacity={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Grand Transitional Mist Gate placed strictly at the boundary between old & new biome
 */
export function TransitionPortalGate({ z, targetBiomeId }) {
  const curtainRef = useRef();
  const cfg = getBiomeConfig(targetBiomeId);

  useFrame(({ clock }) => {
    if (curtainRef.current) {
      curtainRef.current.material.opacity = 0.36 + Math.sin(clock.getElapsedTime() * 3.8) * 0.12;
    }
  });

  return (
    <group position={[0, 0, z]}>
      {[-4.9, 4.9].map((px, i) => (
        <group key={i} position={[px, 0, 0]}>
          <mesh position={[0, 4.2, 0]} castShadow>
            <boxGeometry args={[1.1, 8.4, 1.3]} />
            <meshStandardMaterial color="#d8e0f0" roughness={0.48} metalness={0.18} />
          </mesh>
          <mesh position={[0, 8.8, 0]}>
            <octahedronGeometry args={[0.58, 0]} />
            <meshStandardMaterial
              color="#eefaff"
              emissive={cfg.accentGlow}
              emissiveIntensity={1.9}
              roughness={0.1}
            />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 6.2, 0]}>
        <torusGeometry args={[5.0, 0.42, 14, 42, Math.PI]} />
        <meshStandardMaterial
          color="#e8effa"
          emissive={cfg.accentGlow}
          emissiveIntensity={0.45}
          roughness={0.38}
          metalness={0.35}
        />
      </mesh>
      <mesh ref={curtainRef} position={[0, 4.5, 0]}>
        <planeGeometry args={[9.4, 9.5]} />
        <meshBasicMaterial
          color={cfg.accentGlow}
          transparent
          opacity={0.38}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/**
 * Renders strictly managed biome-tagged segments so old biome geometry NEVER lingers
 */
export function BiomeSegments({ segments = [] }) {
  return (
    <group>
      {segments.map((seg) => (
        <group key={seg.id} position={[0, 0, seg.z]}>
          {seg.biomeId === 'city' && <CitySegment segSeed={seg.id} />}
          {seg.biomeId === 'ocean' && <OceanSegment segSeed={seg.id} />}
          {seg.biomeId === 'forest' && <ForestSegment segSeed={seg.id} />}
          {seg.biomeId === 'sky' && <SkySegment segSeed={seg.id} />}
        </group>
      ))}
    </group>
  );
}

/**
 * Word-wraps text cleanly inside the heart canvas so every line reads gracefully.
 */
function drawWrappedText(ctx, text, x, startY, maxWidth, lineHeight, font) {
  ctx.font = font;
  const words = text.split(' ');
  let line = '';
  let y = startY;
  for (let i = 0; i < words.length; i++) {
    const testLine = line + (line ? ' ' : '') + words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = words[i];
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

/**
 * Giant luminous blue heart CanvasTexture with the user's heartfelt ending letter written inside!
 */
let cachedSkyHeartTex = null;
function getSkyHeartTexture() {
  if (cachedSkyHeartTex) return cachedSkyHeartTex;
  const size = 1400;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, size, size);

  // Outer radiant ambient blue halo
  const halo = ctx.createRadialGradient(size / 2, size * 0.48, 120, size / 2, size * 0.48, 660);
  halo.addColorStop(0, 'rgba(114, 206, 255, 0.55)');
  halo.addColorStop(0.55, 'rgba(42, 108, 214, 0.28)');
  halo.addColorStop(1, 'rgba(20, 48, 110, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);

  // Graceful wide heart path giving generous space for the letter
  const drawHeartPath = (scale = 1, offsetY = 0) => {
    const cx = size / 2;
    const cy = size * 0.46 + offsetY;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 235 * scale);
    ctx.bezierCurveTo(
      cx - 110 * scale, cy - 495 * scale,
      cx - 595 * scale, cy - 445 * scale,
      cx - 565 * scale, cy - 45 * scale
    );
    ctx.bezierCurveTo(
      cx - 535 * scale, cy + 280 * scale,
      cx - 210 * scale, cy + 445 * scale,
      cx, cy + 595 * scale
    );
    ctx.bezierCurveTo(
      cx + 210 * scale, cy + 445 * scale,
      cx + 535 * scale, cy + 280 * scale,
      cx + 565 * scale, cy - 45 * scale
    );
    ctx.bezierCurveTo(
      cx + 595 * scale, cy - 445 * scale,
      cx + 110 * scale, cy - 495 * scale,
      cx, cy - 235 * scale
    );
    ctx.closePath();
  };

  // Heart translucent deep-sapphire-to-sky fill
  drawHeartPath(1, 0);
  const grad = ctx.createLinearGradient(0, 140, 0, 1180);
  grad.addColorStop(0, 'rgba(18, 56, 132, 0.92)');
  grad.addColorStop(0.5, 'rgba(28, 86, 182, 0.9)');
  grad.addColorStop(1, 'rgba(16, 44, 110, 0.94)');
  ctx.fillStyle = grad;
  ctx.fill();

  // Luminous ice-blue double rim glow
  ctx.save();
  ctx.shadowColor = '#78d4ff';
  ctx.shadowBlur = 46;
  ctx.strokeStyle = '#9fe2ff';
  ctx.lineWidth = 14;
  drawHeartPath(1, 0);
  ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = 'rgba(232, 246, 255, 0.65)';
  ctx.lineWidth = 4;
  drawHeartPath(0.95, 4);
  ctx.stroke();

  // Subtle decorative stars around the heart rim
  ctx.fillStyle = '#eaf7ff';
  ctx.font = '34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  [
    [255, 290], [1145, 290], [190, 560], [1210, 560],
    [350, 960], [1050, 960], [700, 175],
  ].forEach(([sx, sy]) => ctx.fillText('✦', sx, sy));

  // Header title inside top lobes
  ctx.save();
  ctx.shadowColor = '#66c7ff';
  ctx.shadowBlur = 20;
  ctx.fillStyle = '#f5fbff';
  ctx.font = '700 54px "Cinzel", Georgia, serif';
  ctx.fillText('Happy New Year babyuuu', size / 2, 405);
  ctx.restore();

  // Thin luminous gold divider
  ctx.strokeStyle = 'rgba(240, 219, 176, 0.78)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(435, 452);
  ctx.lineTo(965, 452);
  ctx.stroke();

  // Main heartfelt letter wrapped neatly inside the heart's widest center
  ctx.fillStyle = '#eef7ff';
  const mainBody = FINAL_MESSAGE.paragraphs[0] || '';
  const afterY = drawWrappedText(
    ctx,
    mainBody,
    size / 2,
    508,
    780,
    40,
    '600 28px "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif'
  );

  // Closing love line glowing warmly near the bottom point
  const closingLine = FINAL_MESSAGE.paragraphs[1] || 'i loveeeee youuuuu babyuuu.';
  ctx.save();
  ctx.shadowColor = '#8ad8ff';
  ctx.shadowBlur = 26;
  ctx.fillStyle = '#fff0c9';
  ctx.font = '700 44px "Cinzel", Georgia, serif';
  ctx.fillText(closingLine, size / 2, Math.min(1025, Math.max(915, afterY + 34)));
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedSkyHeartTex = tex;
  return tex;
}

/**
 * Giant glowing blue heart hovering majestically in the starry sky ahead of both characters!
 */
export function GiantSkyHeart({ position = [0, 8.6, -21] }) {
  const grpRef = useRef();
  const tex = useMemo(() => getSkyHeartTexture(), []);

  useFrame(({ clock }) => {
    if (!grpRef.current) return;
    const t = clock.getElapsedTime();
    grpRef.current.position.y = position[1] + Math.sin(t * 0.85) * 0.28;
    const pulse = 1 + Math.sin(t * 1.4) * 0.015;
    grpRef.current.scale.setScalar(pulse);
  });

  return (
    <group ref={grpRef} position={position}>
      {/* Main radiant sky-heart message display */}
      <mesh>
        <planeGeometry args={[17.5, 17.5]} />
        <meshBasicMaterial map={tex} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

/**
 * Final Destination Floating Sanctuary Island with Distant Fantasy Castle
 * & Giant Glowing Blue Sky Heart watching over both characters!
 */
export function FinalDestination({ z, showSkyHeart = true }) {
  const { stoneMap } = useMemo(() => getProceduralTextures(), []);

  return (
    <group position={[0, 0, z]}>
      <mesh position={[0, -3.8, -1.5]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[10.5, 8.2, 12]} />
        <meshStandardMaterial color="#4a5e85" roughness={0.86} />
      </mesh>
      <mesh position={[0, -0.05, -1.5]} receiveShadow>
        <cylinderGeometry args={[9.6, 10.2, 0.45, 32]} />
        <meshStandardMaterial map={stoneMap} color="#dce5f5" roughness={0.58} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.19, -1.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.8, 3.05, 48]} />
        <meshStandardMaterial color="#dfc082" roughness={0.28} metalness={0.85} />
      </mesh>
      <mesh position={[0, 0.19, -1.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.4, 4.55, 48]} />
        <meshStandardMaterial color="#8ecae6" emissive="#64b5f6" emissiveIntensity={0.9} />
      </mesh>
      <mesh position={[0, 0.12, 5.2]} receiveShadow>
        <boxGeometry args={[5.4, 0.16, 6.2]} />
        <meshStandardMaterial map={stoneMap} color="#e6edf8" roughness={0.62} />
      </mesh>
      <mesh position={[0, 3.2, -5.2]}>
        <torusGeometry args={[5.4, 0.28, 16, 48, Math.PI]} />
        <meshStandardMaterial
          color="#edf2fc"
          emissive="#8ec5ff"
          emissiveIntensity={0.55}
          roughness={0.35}
          metalness={0.3}
        />
      </mesh>
      {[-5.4, 5.4].map((px, i) => (
        <mesh key={i} position={[px, 1.6, -5.2]} castShadow>
          <cylinderGeometry args={[0.3, 0.38, 3.2, 12]} />
          <meshStandardMaterial color="#e6ecf8" roughness={0.48} />
        </mesh>
      ))}
      <FlowerGarden x={-5.4} z={0.8} color="#76e0ff" />
      <FlowerGarden x={5.4} z={0.8} color="#76e0ff" />
      <FantasyLamp x={-4.8} z={2.6} color="#9be7ff" />
      <FantasyLamp x={4.8} z={2.6} color="#9be7ff" />
      <FantasyLamp x={-5.8} z={-2.2} color="#ffe0a3" />
      <FantasyLamp x={5.8} z={-2.2} color="#ffe0a3" />
      <DistantCastle position={[0, 0.8, -46]} scale={1.18} />
      {showSkyHeart && <GiantSkyHeart position={[0, 9.2, -21]} />}
    </group>
  );
}
