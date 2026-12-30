import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const BOX_WRAPS = [
  { body: '#1a3570', lid: '#244894' }, // Deep royal blue
  { body: '#2c488f', lid: '#3c5fae' }, // Royal sapphire blue
  { body: '#4a4e8c', lid: '#6368ab' }, // Soft twilight lavender-blue
];

/**
 * Small, Elegant 3D Fantasy Gift Box Collectible.
 * Deep blue, royal blue & lavender satin wrapping, crisp silver-white ribbons,
 * sculpted multi-loop bow, glowing blue heart emblem on front & back, and subtle
 * hovering magical sparkles.
 */
function GiftBoxCollectible({ item }) {
  const boxRef = useRef();
  const ringRef = useRef();
  const orbitRef = useRef();

  const heartGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.08);
    s.bezierCurveTo(0, 0.14, -0.1, 0.14, -0.1, 0.04);
    s.bezierCurveTo(-0.1, -0.04, 0, -0.1, 0, -0.15);
    s.bezierCurveTo(0, -0.1, 0.1, -0.04, 0.1, 0.04);
    s.bezierCurveTo(0.1, 0.14, 0, 0.14, 0, 0.08);
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.03,
      bevelEnabled: true,
      bevelSize: 0.01,
      bevelThickness: 0.01,
      bevelSegments: 2,
    });
    g.center();
    return g;
  }, []);

  const wrap = BOX_WRAPS[item.id % BOX_WRAPS.length];

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (boxRef.current) {
      boxRef.current.position.y = 1.24 + Math.sin(t * 2.5 + item.id) * 0.16;
      boxRef.current.rotation.y = Math.sin(t * 1.15 + item.id * 0.7) * 0.55;
      boxRef.current.rotation.z = Math.sin(t * 1.6 + item.id) * 0.04;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.7;
      const pulse = 1 + Math.sin(t * 2.8 + item.id) * 0.06;
      ringRef.current.scale.set(pulse, pulse, 1);
    }
    if (orbitRef.current) {
      orbitRef.current.rotation.y = -t * 1.5;
    }
  });

  if (item.collected) return null;

  return (
    <group position={[item.x, 0, item.z]}>
      {/* Delicate ground halo marking reachable gift lane */}
      <mesh position={[0, 0.092, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.62, 0.84, 32]} />
        <meshBasicMaterial color="#9ad6ff" transparent opacity={0.72} />
      </mesh>
      <mesh position={[0, 0.094, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.36, 0.42, 24]} />
        <meshBasicMaterial color="#e8eefc" transparent opacity={0.75} />
      </mesh>

      <group ref={boxRef} position={[0, 1.24, 0]}>
        {/* Soft glowing edge aura ring */}
        <mesh ref={ringRef} position={[0, 0.04, 0]} rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[0.84, 0.015, 8, 36]} />
          <meshStandardMaterial
            color="#d8f0ff"
            emissive="#72c4ff"
            emissiveIntensity={1.25}
          />
        </mesh>

        {/* Main gift box body */}
        <mesh position={[0, -0.06, 0]} castShadow>
          <boxGeometry args={[0.86, 0.74, 0.86]} />
          <meshStandardMaterial
            color={wrap.body}
            emissive={wrap.body}
            emissiveIntensity={0.22}
            roughness={0.34}
            metalness={0.22}
          />
        </mesh>

        {/* Crisp silver-white satin cross ribbons on box body */}
        <mesh position={[0, -0.06, 0]}>
          <boxGeometry args={[0.89, 0.75, 0.16]} />
          <meshStandardMaterial color="#edf2fa" roughness={0.28} metalness={0.48} />
        </mesh>
        <mesh position={[0, -0.06, 0]}>
          <boxGeometry args={[0.16, 0.75, 0.89]} />
          <meshStandardMaterial color="#edf2fa" roughness={0.28} metalness={0.48} />
        </mesh>

        {/* Slightly overhanging velvet lid */}
        <mesh position={[0, 0.34, 0]} castShadow>
          <boxGeometry args={[0.96, 0.19, 0.96]} />
          <meshStandardMaterial
            color={wrap.lid}
            emissive={wrap.lid}
            emissiveIntensity={0.24}
            roughness={0.3}
            metalness={0.24}
          />
        </mesh>
        <mesh position={[0, 0.345, 0]}>
          <boxGeometry args={[0.99, 0.2, 0.18]} />
          <meshStandardMaterial color="#f5f8ff" roughness={0.26} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.345, 0]}>
          <boxGeometry args={[0.18, 0.2, 0.99]} />
          <meshStandardMaterial color="#f5f8ff" roughness={0.26} metalness={0.5} />
        </mesh>

        {/* Glowing blue heart emblem on front & back of the box */}
        <mesh geometry={heartGeo} position={[0, -0.05, 0.455]}>
          <meshStandardMaterial
            color="#d8f5ff"
            emissive="#64c8ff"
            emissiveIntensity={1.65}
            roughness={0.15}
          />
        </mesh>
        <mesh geometry={heartGeo} position={[0, -0.05, -0.455]} rotation={[0, Math.PI, 0]}>
          <meshStandardMaterial
            color="#d8f5ff"
            emissive="#64c8ff"
            emissiveIntensity={1.65}
            roughness={0.15}
          />
        </mesh>

        {/* Delicate multi-loop silver-white satin bow on top */}
        <group position={[0, 0.51, 0]}>
          {[0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((angle, i) => (
            <group key={i} rotation={[0, angle, 0]}>
              <mesh position={[0.16, 0.04, 0]} rotation={[0, 0, -0.56]} scale={[1.3, 0.7, 0.62]}>
                <torusGeometry args={[0.125, 0.036, 8, 18]} />
                <meshStandardMaterial color="#f5f8ff" roughness={0.25} metalness={0.45} />
              </mesh>
            </group>
          ))}
          {/* Tiny luminous ice-blue diamond knot */}
          <mesh position={[0, 0.04, 0]}>
            <octahedronGeometry args={[0.095, 0]} />
            <meshStandardMaterial
              color="#e6f9ff"
              emissive="#6ec8ff"
              emissiveIntensity={1.85}
              roughness={0.1}
            />
          </mesh>
        </group>

        {/* Subtle orbiting magical dust crystals */}
        <group ref={orbitRef}>
          <mesh position={[-0.78, 0.14, 0]}>
            <octahedronGeometry args={[0.06, 0]} />
            <meshStandardMaterial color="#e0f7ff" emissive="#7cc8ff" emissiveIntensity={1.7} />
          </mesh>
          <mesh position={[0.78, -0.08, 0]}>
            <octahedronGeometry args={[0.055, 0]} />
            <meshStandardMaterial color="#e8dbff" emissive="#a8b4ff" emissiveIntensity={1.5} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export function Collectibles({ collectibles = [] }) {
  return (
    <group>
      {collectibles.map((item) => (
        <GiftBoxCollectible key={item.id} item={item} />
      ))}
    </group>
  );
}
