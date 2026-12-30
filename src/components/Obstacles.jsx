import React, { useMemo } from 'react';
import { getProceduralTextures } from '../utils/proceduralTextures';

/**
 * Biome-Matched Fantasy Obstacles
 * Every obstacle strictly reflects its biomeId so zero mismatched props appear.
 *
 * Types:
 *  - 'hurdle'   -> Low barrier (JUMP over)
 *  - 'arch'     -> Elevated lintel/banner (SLIDE under)
 *  - 'monolith' -> Tall crystal/ruin/pillar (SWITCH lanes)
 */

function FantasyHurdle({ x, z, biomeId }) {
  const { stoneMap, woodMap, barkMap } = useMemo(() => getProceduralTextures(), []);

  if (biomeId === 'forest') {
    // Mossy fallen ancient log with glowing blue forest spores
    return (
      <group position={[x, 0, z]}>
        <mesh position={[0, 0.42, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.3, 0.34, 1.88, 10]} />
          <meshStandardMaterial map={barkMap} color="#6b564a" roughness={0.9} />
        </mesh>
        <mesh position={[-0.45, 0.72, 0.12]}>
          <dodecahedronGeometry args={[0.14, 0]} />
          <meshStandardMaterial color="#a8f5ec" emissive="#4dd4c6" emissiveIntensity={1.2} />
        </mesh>
        <mesh position={[0.48, 0.68, -0.08]}>
          <dodecahedronGeometry args={[0.11, 0]} />
          <meshStandardMaterial color="#a8f5ec" emissive="#4dd4c6" emissiveIntensity={1.2} />
        </mesh>
      </group>
    );
  }

  if (biomeId === 'ocean') {
    // Weathered timber pier barrier with glowing rope lanterns
    return (
      <group position={[x, 0, z]}>
        <mesh position={[-0.82, 0.46, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.14, 0.92, 8]} />
          <meshStandardMaterial map={woodMap} color="#5e4b40" roughness={0.85} />
        </mesh>
        <mesh position={[0.82, 0.46, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.14, 0.92, 8]} />
          <meshStandardMaterial map={woodMap} color="#5e4b40" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.64, 0]} castShadow>
          <boxGeometry args={[1.68, 0.28, 0.18]} />
          <meshStandardMaterial map={woodMap} color="#7a6456" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.64, 0.12]}>
          <octahedronGeometry args={[0.12, 0]} />
          <meshStandardMaterial color="#c4f6ff" emissive="#48cae4" emissiveIntensity={1.45} />
        </mesh>
      </group>
    );
  }

  if (biomeId === 'sky') {
    // Carved floating marble sanctuary rail with subtle sapphire rune strip
    return (
      <group position={[x, 0, z]}>
        <mesh position={[-0.82, 0.44, 0]} castShadow>
          <boxGeometry args={[0.2, 0.88, 0.22]} />
          <meshStandardMaterial map={stoneMap} color="#e6edf8" roughness={0.5} />
        </mesh>
        <mesh position={[0.82, 0.44, 0]} castShadow>
          <boxGeometry args={[0.2, 0.88, 0.22]} />
          <meshStandardMaterial map={stoneMap} color="#e6edf8" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.64, 0]} castShadow>
          <boxGeometry args={[1.65, 0.26, 0.2]} />
          <meshStandardMaterial color="#d4b47c" roughness={0.35} metalness={0.78} />
        </mesh>
        <mesh position={[0, 0.64, 0.11]}>
          <boxGeometry args={[1.25, 0.08, 0.04]} />
          <meshStandardMaterial color="#bce8ff" emissive="#70c4ff" emissiveIntensity={1.4} />
        </mesh>
      </group>
    );
  }

  // City: Ornate wrought-iron & carved stone barricade with sapphire crest
  return (
    <group position={[x, 0, z]}>
      <mesh position={[-0.82, 0.46, 0]} castShadow>
        <boxGeometry args={[0.22, 0.92, 0.24]} />
        <meshStandardMaterial map={stoneMap} color="#687da8" roughness={0.62} />
      </mesh>
      <mesh position={[0.82, 0.46, 0]} castShadow>
        <boxGeometry args={[0.22, 0.92, 0.24]} />
        <meshStandardMaterial map={stoneMap} color="#687da8" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.62, 0]} castShadow>
        <boxGeometry args={[1.6, 0.34, 0.16]} />
        <meshStandardMaterial color="#2f4369" roughness={0.48} metalness={0.42} />
      </mesh>
      <mesh position={[0, 0.62, 0.095]}>
        <boxGeometry args={[1.38, 0.07, 0.03]} />
        <meshStandardMaterial color="#d9b574" roughness={0.32} metalness={0.82} />
      </mesh>
      <mesh position={[0, 0.62, 0.11]}>
        <octahedronGeometry args={[0.1, 0]} />
        <meshStandardMaterial color="#bce8ff" emissive="#6bb8ff" emissiveIntensity={1.4} />
      </mesh>
    </group>
  );
}

function FantasyArch({ x, z, biomeId }) {
  const { stoneMap, barkMap } = useMemo(() => getProceduralTextures(), []);

  const pillarColor =
    biomeId === 'forest' ? '#4a3d38' : biomeId === 'ocean' ? '#3d5169' : biomeId === 'sky' ? '#e6ecf7' : '#536996';
  const bannerColor =
    biomeId === 'forest' ? '#245c63' : biomeId === 'ocean' ? '#1c5f85' : biomeId === 'sky' ? '#456cb5' : '#244780';
  const glowColor =
    biomeId === 'forest' ? '#5ce1d6' : biomeId === 'ocean' ? '#5ce1e6' : biomeId === 'sky' ? '#a2d2ff' : '#72c4ff';

  return (
    <group position={[x, 0, z]}>
      {/* Twin tall side columns clear of slide lane */}
      {[-0.96, 0.96].map((px, i) => (
        <mesh key={i} position={[px, 1.48, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.13, 2.96, 8]} />
          <meshStandardMaterial
            map={biomeId === 'forest' ? barkMap : stoneMap}
            color={pillarColor}
            roughness={biomeId === 'sky' ? 0.45 : 0.72}
          />
        </mesh>
      ))}
      {/* Overhead stone / timber / crystal lintel */}
      <mesh position={[0, 2.12, 0]} castShadow>
        <boxGeometry args={[2.06, 0.88, 0.26]} />
        <meshStandardMaterial color={bannerColor} roughness={0.55} />
      </mesh>
      {/* Antique gold framing trim */}
      <mesh position={[0, 2.54, 0.14]}>
        <boxGeometry args={[2.08, 0.08, 0.05]} />
        <meshStandardMaterial color="#d9b574" roughness={0.3} metalness={0.82} />
      </mesh>
      <mesh position={[0, 1.7, 0.14]}>
        <boxGeometry args={[2.08, 0.08, 0.05]} />
        <meshStandardMaterial color="#d9b574" roughness={0.3} metalness={0.82} />
      </mesh>
      {/* Hanging subtle rune crystals signaling SLIDE UNDER */}
      {[-0.55, 0, 0.55].map((cx, i) => (
        <mesh key={i} position={[cx, 1.48, 0.1]}>
          <octahedronGeometry args={[0.11, 0]} />
          <meshStandardMaterial color="#e6faff" emissive={glowColor} emissiveIntensity={1.5} />
        </mesh>
      ))}
    </group>
  );
}

function FantasyMonolith({ x, z, biomeId }) {
  const { stoneMap } = useMemo(() => getProceduralTextures(), []);

  if (biomeId === 'forest') {
    // Ancient mossy rune boulder + glowing teal crystal formation
    return (
      <group position={[x, 0, z]}>
        <mesh position={[0, 1.25, 0]} castShadow>
          <dodecahedronGeometry args={[1.05, 0]} />
          <meshStandardMaterial map={stoneMap} color="#415957" roughness={0.86} />
        </mesh>
        <mesh position={[0.28, 2.25, 0.1]} rotation={[0.12, 0.4, -0.18]}>
          <octahedronGeometry args={[0.55, 0]} />
          <meshStandardMaterial
            color="#bdf7f0"
            emissive="#4dd4c6"
            emissiveIntensity={1.15}
            roughness={0.2}
          />
        </mesh>
      </group>
    );
  }

  if (biomeId === 'sky') {
    // Tall floating azure crystal cluster anchored on shattered marble plinth
    return (
      <group position={[x, 0, z]}>
        <mesh position={[0, 0.42, 0]} castShadow>
          <boxGeometry args={[1.55, 0.84, 2.2]} />
          <meshStandardMaterial map={stoneMap} color="#dce5f5" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.95, 0]} castShadow>
          <octahedronGeometry args={[0.85, 0]} />
          <meshStandardMaterial
            color="#ccf0ff"
            emissive="#6bb8ff"
            emissiveIntensity={0.9}
            roughness={0.18}
            metalness={0.38}
          />
        </mesh>
        <mesh position={[-0.5, 1.35, 0.4]} rotation={[0.2, 0.2, 0.3]}>
          <octahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial color="#e0f5ff" emissive="#8ec5ff" emissiveIntensity={1.1} />
        </mesh>
      </group>
    );
  }

  if (biomeId === 'ocean') {
    // Tall weathered sea-stone beacon pillar with glowing cyan lantern crest
    return (
      <group position={[x, 0, z]}>
        <mesh position={[0, 0.4, 0]} castShadow>
          <cylinderGeometry args={[0.78, 0.96, 0.8, 8]} />
          <meshStandardMaterial map={stoneMap} color="#415873" roughness={0.78} />
        </mesh>
        <mesh position={[0, 1.55, 0]} castShadow>
          <cylinderGeometry args={[0.52, 0.72, 1.9, 8]} />
          <meshStandardMaterial map={stoneMap} color="#7c94ad" roughness={0.68} />
        </mesh>
        <mesh position={[0, 2.75, 0]}>
          <octahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial color="#c8f7ff" emissive="#48cae4" emissiveIntensity={1.6} />
        </mesh>
      </group>
    );
  }

  // City: Grand carved obelisk monument with gold collar & glowing sapphire shard
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.38, 0]} castShadow>
        <boxGeometry args={[1.6, 0.76, 2.6]} />
        <meshStandardMaterial map={stoneMap} color="#536891" roughness={0.62} />
      </mesh>
      <mesh position={[0, 1.55, 0]} castShadow>
        <cylinderGeometry args={[0.56, 0.74, 2.1, 4]} />
        <meshStandardMaterial map={stoneMap} color="#758cb8" roughness={0.56} />
      </mesh>
      <mesh position={[0, 2.75, 0]}>
        <octahedronGeometry args={[0.44, 0]} />
        <meshStandardMaterial
          color="#ccebff"
          emissive="#6bb8ff"
          emissiveIntensity={1.4}
          roughness={0.18}
        />
      </mesh>
    </group>
  );
}

export function Obstacles({ obstacles = [] }) {
  return (
    <group>
      {obstacles.map((obs) => {
        if (obs.type === 'hurdle') {
          return <FantasyHurdle key={obs.id} x={obs.x} z={obs.z} biomeId={obs.biomeId} />;
        }
        if (obs.type === 'arch') {
          return <FantasyArch key={obs.id} x={obs.x} z={obs.z} biomeId={obs.biomeId} />;
        }
        return <FantasyMonolith key={obs.id} x={obs.x} z={obs.z} biomeId={obs.biomeId} />;
      })}
    </group>
  );
}
