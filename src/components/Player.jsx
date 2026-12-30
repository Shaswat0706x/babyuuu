import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

/**
 * Semi-Realistic 3D Fantasy-Anime Couple Characters sculpted after the user's
 * reference photographs:
 *  - Male: warm medium-brown complexion, expressive dark brown eyes, dark naturally
 *    wavy voluminous hair with loose forehead strands, short neatly maintained
 *    beard & moustache, gentle playful smile; fitted midnight-navy jacket with
 *    silver trim, layered inner shirt, tailored trousers & boots.
 *  - Female: warm medium-brown complexion, expressive dark brown eyes, signature
 *    long thick dark wavy hair with soft volume & secondary running motion,
 *    delicate silver earrings & gentle charming smile; royal-blue & midnight-blue
 *    layered fantasy-adventure outfit with silver & lavender trim.
 *
 * Modes: 'idle', 'wave', 'running', 'jumping', 'landing', 'sliding', 'celebrate'
 */
export function Player({
  character = 'girl',
  mode = 'running',
  position = [0, 0, 0],
  rotationY = Math.PI,
  tiltZ = 0,
  blink = false,
  scale = 1,
}) {
  const rootRef = useRef();
  const bodyRef = useRef();
  const headRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const leftForearmRef = useRef();
  const rightForearmRef = useRef();
  const leftLegRef = useRef();
  const rightLegRef = useRef();
  const leftShinRef = useRef();
  const rightShinRef = useRef();
  const hairBackRef = useRef();
  const hairMidRef = useRef();
  const skirtOrCoatRef = useRef();

  const isFemale = character === 'girl';

  const palette = isFemale
    ? {
        skin: '#bc815a', // radiant warm medium-brown skin matching reference photos
        hair: '#16131b', // rich thick dark hair
        hairWave: '#272230', // subtle wave highlight
        main: '#1d4487', // royal blue fantasy tunic/bodice
        deep: '#152e5c', // midnight blue layered overskirt
        trim: '#e4eaf7', // crisp silver-white trim
        lavender: '#b5b8eb', // delicate lavender accent sash
        silver: '#cfd8e8',
        leggings: '#182238',
        boots: '#1b2030',
        eye: '#241612', // expressive dark brown eyes
        lip: '#8e4f52',
      }
    : {
        skin: '#b67b54', // warm medium-brown skin matching reference photos
        hair: '#18151d', // dark naturally wavy hair
        hairWave: '#2a2636',
        beard: '#1b1617', // short neatly maintained beard & moustache
        main: '#162b54', // fitted deep navy fantasy jacket
        inner: '#e6edf7', // layered crisp light inner shirt
        trousers: '#1a2236', // tailored dark trousers
        silver: '#cdd7e6',
        boots: '#1e1b22',
        eye: '#241612', // expressive dark brown eyes
        lip: '#854c46',
      };

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!rootRef.current || !bodyRef.current) return;

    rootRef.current.visible = blink ? Math.floor(t * 14) % 2 === 0 : true;

    let bodyY = 0;
    let bodyRotX = 0;
    let bodyRotZ = tiltZ;
    let headRotX = 0;
    let headRotY = 0;
    let headRotZ = 0;
    let lArmX = 0;
    let rArmX = 0;
    let lArmZ = 0.1;
    let rArmZ = -0.1;
    let lElbowX = -0.12;
    let rElbowX = -0.12;
    let lLegX = 0;
    let rLegX = 0;
    let lKneeX = 0.04;
    let rKneeX = 0.04;
    let hairWaveX = 0.08;
    let hairWaveZ = 0;
    let skirtWaveX = 0.08;

    if (mode === 'running') {
      const cycle = t * 11.2;
      const stride = Math.sin(cycle);
      bodyY = Math.abs(Math.cos(cycle)) * 0.085;
      bodyRotX = -0.2;
      headRotX = 0.12 + Math.sin(cycle * 2) * 0.025;
      lArmX = stride * 0.86;
      rArmX = -stride * 0.86;
      lArmZ = 0.15;
      rArmZ = -0.15;
      lElbowX = -0.56 - Math.max(0, stride) * 0.28;
      rElbowX = -0.56 - Math.max(0, -stride) * 0.28;
      lLegX = -stride * 0.82;
      rLegX = stride * 0.82;
      lKneeX = Math.max(0.08, stride * 0.92);
      rKneeX = Math.max(0.08, -stride * 0.92);
      hairWaveX = 0.44 + Math.sin(cycle * 2 + 0.5) * 0.12;
      hairWaveZ = Math.sin(cycle) * 0.06;
      skirtWaveX = 0.36 + Math.sin(cycle * 2) * 0.1;
    } else if (mode === 'jumping') {
      bodyY = 0.06;
      bodyRotX = -0.16;
      headRotX = 0.08;
      lArmX = 1.55;
      rArmX = 1.2;
      lArmZ = 0.26;
      rArmZ = -0.26;
      lElbowX = -0.32;
      rElbowX = -0.38;
      lLegX = -0.58;
      rLegX = 0.34;
      lKneeX = 0.8;
      rKneeX = 0.4;
      hairWaveX = 0.68 + Math.sin(t * 9) * 0.08;
      skirtWaveX = 0.58 + Math.sin(t * 8) * 0.08;
    } else if (mode === 'landing') {
      // Smooth cushioned knee bend upon landing from a jump
      bodyY = -0.16;
      bodyRotX = -0.24;
      headRotX = 0.16;
      lArmX = 0.3;
      rArmX = 0.3;
      lArmZ = 0.32;
      rArmZ = -0.32;
      lElbowX = -0.45;
      rElbowX = -0.45;
      lLegX = -0.34;
      rLegX = -0.34;
      lKneeX = 0.62;
      rKneeX = 0.62;
      hairWaveX = 0.24;
      skirtWaveX = 0.26;
    } else if (mode === 'sliding') {
      bodyY = -0.62;
      bodyRotX = 1.1;
      headRotX = -0.76;
      lArmX = -0.58;
      rArmX = -0.88;
      lArmZ = 0.5;
      rArmZ = -0.5;
      lElbowX = -0.3;
      rElbowX = -0.2;
      lLegX = -0.28;
      rLegX = -0.05;
      lKneeX = 0.2;
      rKneeX = 0.56;
      hairWaveX = 0.16;
      skirtWaveX = 0.12;
    } else if (mode === 'wave') {
      bodyY = Math.sin(t * 1.9) * 0.018;
      headRotZ = Math.sin(t * 1.4) * 0.035;
      headRotY = Math.sin(t * 0.9) * 0.06;
      lArmX = 0.04;
      lArmZ = 0.11;
      rArmX = 0.34;
      rArmZ = -2.26 + Math.sin(t * 4.2) * 0.18;
      rElbowX = -0.46;
      hairWaveX = 0.1 + Math.sin(t * 1.8) * 0.035;
      hairWaveZ = Math.sin(t * 1.3) * 0.02;
      skirtWaveX = 0.12 + Math.sin(t * 1.8) * 0.03;
    } else if (mode === 'watching') {
      // Serene romantic pose: standing together gazing gently up at the sky heart
      bodyY = Math.sin(t * 1.6) * 0.014;
      headRotX = -0.34 + Math.sin(t * 0.9) * 0.03; // tilted gracefully upward!
      headRotY = isFemale ? -0.14 : 0.14;
      headRotZ = Math.sin(t * 1.2) * 0.025;
      lArmX = 0.05;
      rArmX = 0.05;
      lArmZ = isFemale ? 0.16 : 0.08;
      rArmZ = isFemale ? -0.08 : -0.16;
      hairWaveX = 0.14 + Math.sin(t * 1.5) * 0.04;
      skirtWaveX = 0.14 + Math.sin(t * 1.4) * 0.04;
    } else if (mode === 'celebrate') {
      bodyY = Math.sin(t * 2.8) * 0.035;
      headRotZ = Math.sin(t * 1.7) * 0.04;
      lArmX = 0.42 + Math.sin(t * 3.0) * 0.08;
      rArmX = 0.42 - Math.sin(t * 3.0) * 0.08;
      lArmZ = 0.24;
      rArmZ = -0.24;
      lElbowX = -0.52;
      rElbowX = -0.52;
      hairWaveX = 0.18 + Math.sin(t * 2.6) * 0.05;
      skirtWaveX = 0.2 + Math.sin(t * 2.6) * 0.05;
    } else {
      bodyY = Math.sin(t * 1.8) * 0.014;
      headRotY = Math.sin(t * 0.7) * 0.04;
      hairWaveX = 0.09 + Math.sin(t * 1.7) * 0.025;
      skirtWaveX = 0.1 + Math.sin(t * 1.7) * 0.025;
    }

    const r = mode === 'landing' ? 0.36 : 0.24;
    bodyRef.current.position.y += (bodyY - bodyRef.current.position.y) * r;
    bodyRef.current.rotation.x += (bodyRotX - bodyRef.current.rotation.x) * r;
    bodyRef.current.rotation.z += (bodyRotZ - bodyRef.current.rotation.z) * r;

    if (headRef.current) {
      headRef.current.rotation.x += (headRotX - headRef.current.rotation.x) * r;
      headRef.current.rotation.y += (headRotY - headRef.current.rotation.y) * r;
      headRef.current.rotation.z += (headRotZ - headRef.current.rotation.z) * r;
    }
    if (leftArmRef.current) {
      leftArmRef.current.rotation.x += (lArmX - leftArmRef.current.rotation.x) * r;
      leftArmRef.current.rotation.z += (lArmZ - leftArmRef.current.rotation.z) * r;
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.x += (rArmX - rightArmRef.current.rotation.x) * r;
      rightArmRef.current.rotation.z += (rArmZ - rightArmRef.current.rotation.z) * r;
    }
    if (leftForearmRef.current) {
      leftForearmRef.current.rotation.x += (lElbowX - leftForearmRef.current.rotation.x) * r;
    }
    if (rightForearmRef.current) {
      rightForearmRef.current.rotation.x += (rElbowX - rightForearmRef.current.rotation.x) * r;
    }
    if (leftLegRef.current) {
      leftLegRef.current.rotation.x += (lLegX - leftLegRef.current.rotation.x) * r;
    }
    if (rightLegRef.current) {
      rightLegRef.current.rotation.x += (rLegX - rightLegRef.current.rotation.x) * r;
    }
    if (leftShinRef.current) {
      leftShinRef.current.rotation.x += (lKneeX - leftShinRef.current.rotation.x) * r;
    }
    if (rightShinRef.current) {
      rightShinRef.current.rotation.x += (rKneeX - rightShinRef.current.rotation.x) * r;
    }
    if (hairBackRef.current) {
      hairBackRef.current.rotation.x += (hairWaveX - hairBackRef.current.rotation.x) * 0.18;
      hairBackRef.current.rotation.z += (hairWaveZ - hairBackRef.current.rotation.z) * 0.18;
    }
    if (hairMidRef.current) {
      hairMidRef.current.rotation.x += (hairWaveX * 0.55 - hairMidRef.current.rotation.x) * 0.14;
    }
    if (skirtOrCoatRef.current) {
      skirtOrCoatRef.current.rotation.x += (skirtWaveX - skirtOrCoatRef.current.rotation.x) * 0.2;
    }
  });

  const shoulderWidth = isFemale ? 0.2 : 0.258;
  const hipWidth = isFemale ? 0.112 : 0.112;
  const waistRadiusTop = isFemale ? 0.142 : 0.182;
  const waistRadiusBot = isFemale ? 0.108 : 0.142;
  const heightOffset = isFemale ? 0 : 0.065;

  return (
    <group ref={rootRef} position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Contact shadow */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.43, 24]} />
        <meshBasicMaterial color="#0b152a" transparent opacity={0.32} />
      </mesh>

      <group ref={bodyRef} position={[0, heightOffset, 0]}>
        {isFemale ? (
          /* ---------- HER: Royal-blue & midnight-blue layered fantasy dress w/ silver & lavender trim ---------- */
          <>
            <mesh position={[0, 1.24, 0]} castShadow>
              <cylinderGeometry args={[waistRadiusTop, waistRadiusBot, 0.46, 20]} />
              <meshStandardMaterial color={palette.main} roughness={0.56} />
            </mesh>
            {/* Delicate silver-lavender neckline detail */}
            <mesh position={[0, 1.44, 0.03]} rotation={[Math.PI / 2 + 0.1, 0, 0]}>
              <torusGeometry args={[0.118, 0.018, 8, 22]} />
              <meshStandardMaterial color={palette.trim} roughness={0.38} metalness={0.45} />
            </mesh>
            {/* Small silver chest pendant */}
            <mesh position={[0, 1.36, 0.15]}>
              <octahedronGeometry args={[0.026, 0]} />
              <meshStandardMaterial
                color="#d8f4ff"
                emissive="#72c8ff"
                emissiveIntensity={1.1}
                metalness={0.4}
              />
            </mesh>
            {/* Layered lavender-and-silver waist sash */}
            <mesh position={[0, 1.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[waistRadiusBot + 0.02, 0.026, 8, 24]} />
              <meshStandardMaterial color={palette.lavender} roughness={0.5} />
            </mesh>
            <mesh position={[0, 1.01, waistRadiusBot + 0.035]}>
              <boxGeometry args={[0.06, 0.05, 0.02]} />
              <meshStandardMaterial color={palette.silver} roughness={0.28} metalness={0.82} />
            </mesh>

            {/* Graceful layered royal/midnight-blue skirt */}
            <group ref={skirtOrCoatRef} position={[0, 1.01, 0]}>
              <mesh position={[0, -0.25, 0]} castShadow>
                <cylinderGeometry args={[0.135, 0.34, 0.52, 26]} />
                <meshStandardMaterial color={palette.deep} roughness={0.58} />
              </mesh>
              {/* Soft royal-blue diagonal outer wrap panel */}
              <mesh position={[0, -0.2, 0]}>
                <cylinderGeometry args={[0.145, 0.35, 0.36, 26, 1, true, -0.5, Math.PI * 1.45]} />
                <meshStandardMaterial color={palette.main} roughness={0.54} side={2} />
              </mesh>
              {/* Fine silver hem border */}
              <mesh position={[0, -0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.335, 0.012, 8, 28]} />
                <meshStandardMaterial color={palette.silver} roughness={0.3} metalness={0.8} />
              </mesh>
              {/* Flowing delicate lavender rear sash ribbon */}
              <mesh position={[0, -0.28, -0.25]} rotation={[0.18, 0, 0]}>
                <boxGeometry args={[0.085, 0.46, 0.018]} />
                <meshStandardMaterial color={palette.lavender} roughness={0.48} />
              </mesh>
            </group>
          </>
        ) : (
          /* ---------- HIM: Fitted deep-navy fantasy jacket w/ silver trim & layered shirt ---------- */
          <>
            <mesh position={[0, 1.24, 0]} castShadow>
              <cylinderGeometry args={[waistRadiusTop, waistRadiusBot, 0.48, 20]} />
              <meshStandardMaterial color={palette.main} roughness={0.54} />
            </mesh>
            {/* Layered crisp light inner shirt V-front */}
            <mesh position={[0, 1.27, waistRadiusTop * 0.72]}>
              <boxGeometry args={[0.145, 0.38, 0.06]} />
              <meshStandardMaterial color={palette.inner} roughness={0.62} />
            </mesh>
            {/* Subtle silver lapel piping */}
            <mesh position={[-0.072, 1.29, waistRadiusTop * 0.85]} rotation={[0, 0, -0.2]}>
              <boxGeometry args={[0.02, 0.34, 0.022]} />
              <meshStandardMaterial color={palette.silver} roughness={0.28} metalness={0.84} />
            </mesh>
            <mesh position={[0.072, 1.29, waistRadiusTop * 0.85]} rotation={[0, 0, 0.2]}>
              <boxGeometry args={[0.02, 0.34, 0.022]} />
              <meshStandardMaterial color={palette.silver} roughness={0.28} metalness={0.84} />
            </mesh>
            {/* Structured jacket collar */}
            <mesh position={[0, 1.47, -0.01]}>
              <cylinderGeometry args={[0.145, 0.182, 0.085, 16, 1, true, Math.PI * 0.2, Math.PI * 1.6]} />
              <meshStandardMaterial color={palette.main} roughness={0.52} side={2} />
            </mesh>
            {/* Small silver lapel pin */}
            <mesh position={[0.11, 1.38, 0.165]}>
              <octahedronGeometry args={[0.022, 0]} />
              <meshStandardMaterial color={palette.silver} roughness={0.25} metalness={0.88} />
            </mesh>
            {/* Tailored waist & belt */}
            <mesh position={[0, 0.96, 0]} castShadow>
              <cylinderGeometry args={[0.15, 0.155, 0.16, 16]} />
              <meshStandardMaterial color={palette.trousers} roughness={0.7} />
            </mesh>
            <mesh position={[0, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.156, 0.02, 8, 24]} />
              <meshStandardMaterial color="#2a2428" roughness={0.48} />
            </mesh>
            <mesh position={[0, 1.0, 0.172]}>
              <boxGeometry args={[0.064, 0.052, 0.02]} />
              <meshStandardMaterial color={palette.silver} roughness={0.28} metalness={0.86} />
            </mesh>
            {/* Subtle fitted rear jacket hem moving smoothly during runs */}
            <group ref={skirtOrCoatRef} position={[0, 0.99, -0.14]}>
              <mesh position={[0, -0.18, -0.02]} castShadow>
                <boxGeometry args={[0.3, 0.36, 0.04]} />
                <meshStandardMaterial color={palette.main} roughness={0.55} />
              </mesh>
              <mesh position={[0, -0.35, -0.02]}>
                <boxGeometry args={[0.3, 0.026, 0.045]} />
                <meshStandardMaterial color={palette.silver} roughness={0.3} metalness={0.8} />
              </mesh>
            </group>
          </>
        )}

        {/* Slender natural neck */}
        <mesh position={[0, 1.53, 0]}>
          <cylinderGeometry args={[0.053, 0.062, 0.15, 12]} />
          <meshStandardMaterial color={palette.skin} roughness={0.58} />
        </mesh>

        {/* ---------- HEAD (Sculpted features inspired by the couple's photos) ---------- */}
        <group ref={headRef} position={[0, 1.71, 0.01]}>
          {/* Oval head cranium */}
          <mesh scale={[0.93, 1.06, 0.97]} castShadow>
            <sphereGeometry args={[0.165, 24, 24]} />
            <meshStandardMaterial color={palette.skin} roughness={0.56} />
          </mesh>
          {/* Tapered natural jawline */}
          <mesh position={[0, -0.092, 0.04]} scale={[0.74, 0.62, 0.72]}>
            <coneGeometry args={[0.122, 0.175, 16]} />
            <meshStandardMaterial color={palette.skin} roughness={0.56} />
          </mesh>

          {/* Ears (+ delicate silver drop earrings for Her matching her photos!) */}
          <mesh position={[-0.146, -0.01, 0]}>
            <sphereGeometry args={[0.025, 8, 8]} />
            <meshStandardMaterial color={palette.skin} roughness={0.58} />
          </mesh>
          <mesh position={[0.146, -0.01, 0]}>
            <sphereGeometry args={[0.025, 8, 8]} />
            <meshStandardMaterial color={palette.skin} roughness={0.58} />
          </mesh>
          {isFemale && (
            <>
              <mesh position={[-0.15, -0.042, 0.01]}>
                <sphereGeometry args={[0.014, 8, 8]} />
                <meshStandardMaterial color={palette.silver} roughness={0.22} metalness={0.88} />
              </mesh>
              <mesh position={[0.15, -0.042, 0.01]}>
                <sphereGeometry args={[0.014, 8, 8]} />
                <meshStandardMaterial color={palette.silver} roughness={0.22} metalness={0.88} />
              </mesh>
            </>
          )}

          {/* Expressive dark brown eyes & natural eyebrows */}
          {[-0.056, 0.056].map((ex, i) => (
            <group key={i} position={[ex, -0.002, 0.144]}>
              <mesh scale={[1.1, 0.64, 0.4]}>
                <sphereGeometry args={[0.026, 10, 10]} />
                <meshBasicMaterial color="#f6f7fa" />
              </mesh>
              <mesh position={[0, -0.001, 0.008]} scale={[0.92, 0.92, 0.4]}>
                <sphereGeometry args={[0.018, 10, 10]} />
                <meshBasicMaterial color={palette.eye} />
              </mesh>
              <mesh position={[0.006, 0.005, 0.015]}>
                <sphereGeometry args={[0.0044, 6, 6]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
              {/* Lash line */}
              <mesh position={[0, 0.014, 0.007]} rotation={[0, 0, i === 0 ? 0.1 : -0.1]}>
                <boxGeometry args={[0.054, 0.0085, 0.01]} />
                <meshBasicMaterial color="#141117" />
              </mesh>
              {/* Fuller natural dark eyebrows */}
              <mesh position={[0, 0.044, 0.004]} rotation={[0, 0, i === 0 ? 0.06 : -0.06]}>
                <boxGeometry args={[isFemale ? 0.05 : 0.058, isFemale ? 0.008 : 0.011, 0.008]} />
                <meshBasicMaterial color={palette.hair} />
              </mesh>
            </group>
          ))}

          {/* Sculpted nose & warm gentle smile */}
          <mesh position={[0, -0.042, 0.161]} rotation={[0.3, 0, 0]}>
            <coneGeometry args={[0.014, 0.032, 6]} />
            <meshStandardMaterial color={palette.skin} roughness={0.56} />
          </mesh>
          <mesh position={[0, -0.084, 0.144]} rotation={[0.24, 0, Math.PI]}>
            <torusGeometry args={[isFemale ? 0.028 : 0.026, 0.0055, 6, 12, Math.PI]} />
            <meshStandardMaterial color={palette.lip} roughness={0.5} />
          </mesh>

          {/* MALE: Short, neatly maintained beard & moustache matching his look in the photos! */}
          {!isFemale && (
            <group>
              {/* Contoured neat beard wrapping jawline & chin */}
              <mesh position={[0, -0.105, 0.062]} scale={[0.92, 0.62, 0.9]}>
                <sphereGeometry args={[0.118, 16, 12, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.5]} />
                <meshStandardMaterial color={palette.beard} roughness={0.85} />
              </mesh>
              {/* Left & right cheek jaw beard blend */}
              <mesh position={[-0.1, -0.082, 0.065]} rotation={[0.1, -0.35, -0.45]}>
                <capsuleGeometry args={[0.026, 0.08, 6, 8]} />
                <meshStandardMaterial color={palette.beard} roughness={0.86} />
              </mesh>
              <mesh position={[0.1, -0.082, 0.065]} rotation={[0.1, 0.35, 0.45]}>
                <capsuleGeometry args={[0.026, 0.08, 6, 8]} />
                <meshStandardMaterial color={palette.beard} roughness={0.86} />
              </mesh>
              {/* Neatly trimmed moustache above smile */}
              <mesh position={[0, -0.065, 0.149]} rotation={[0, 0, Math.PI / 2]}>
                <capsuleGeometry args={[0.009, 0.056, 6, 8]} />
                <meshStandardMaterial color={palette.beard} roughness={0.85} />
              </mesh>
            </group>
          )}

          {/* ---------- HAIRSTYLES MATCHING REFERENCE PHOTOS ---------- */}
          {/* Base crown volume */}
          <mesh position={[0, 0.052, -0.02]} scale={[1.0, 1.06, 1.04]} castShadow>
            <sphereGeometry args={[0.174, 24, 20, 0, Math.PI * 2, 0, Math.PI * 0.64]} />
            <meshStandardMaterial color={palette.hair} roughness={0.5} />
          </mesh>

          {isFemale ? (
            /* HER: Signature LONG, thick, dark wavy hair with soft natural waves & volume! */
            <>
              <mesh position={[0, 0.11, -0.01]} scale={[0.96, 0.56, 0.98]}>
                <sphereGeometry args={[0.165, 16, 12]} />
                <meshStandardMaterial color={palette.hairWave} roughness={0.46} />
              </mesh>
              {/* Soft side-swept wavy front bangs framing her forehead */}
              <mesh position={[-0.08, 0.088, 0.12]} rotation={[0.26, -0.25, -0.3]}>
                <capsuleGeometry args={[0.036, 0.1, 6, 8]} />
                <meshStandardMaterial color={palette.hair} roughness={0.5} />
              </mesh>
              <mesh position={[0.085, 0.088, 0.116]} rotation={[0.26, 0.25, 0.34]}>
                <capsuleGeometry args={[0.038, 0.11, 6, 8]} />
                <meshStandardMaterial color={palette.hair} roughness={0.5} />
              </mesh>
              {/* Thick wavy side tendrils flowing naturally past cheeks onto shoulders */}
              <mesh position={[-0.148, -0.075, 0.05]} rotation={[0.04, 0, 0.08]}>
                <capsuleGeometry args={[0.048, 0.34, 6, 10]} />
                <meshStandardMaterial color={palette.hair} roughness={0.5} />
              </mesh>
              <mesh position={[0.148, -0.075, 0.05]} rotation={[0.04, 0, -0.08]}>
                <capsuleGeometry args={[0.048, 0.34, 6, 10]} />
                <meshStandardMaterial color={palette.hair} roughness={0.5} />
              </mesh>
              {/* Upper-mid cascading wavy hair layer (subtle secondary motion!) */}
              <group ref={hairMidRef} position={[0, 0.01, -0.11]}>
                <mesh position={[0, -0.18, -0.04]} castShadow>
                  <capsuleGeometry args={[0.155, 0.3, 8, 12]} />
                  <meshStandardMaterial color={palette.hair} roughness={0.5} />
                </mesh>
                <mesh position={[-0.12, -0.22, 0.0]} rotation={[0.04, 0, 0.12]}>
                  <capsuleGeometry args={[0.08, 0.34, 6, 10]} />
                  <meshStandardMaterial color={palette.hairWave} roughness={0.48} />
                </mesh>
                <mesh position={[0.12, -0.22, 0.0]} rotation={[0.04, 0, -0.12]}>
                  <capsuleGeometry args={[0.08, 0.34, 6, 10]} />
                  <meshStandardMaterial color={palette.hairWave} roughness={0.48} />
                </mesh>
              </group>
              {/* Lower flowing thick dark waves (billows dynamically when running & jumping!) */}
              <group ref={hairBackRef} position={[0, -0.14, -0.14]}>
                <mesh position={[0, -0.24, -0.02]} castShadow>
                  <capsuleGeometry args={[0.14, 0.42, 8, 12]} />
                  <meshStandardMaterial color={palette.hair} roughness={0.5} />
                </mesh>
                <mesh position={[-0.095, -0.28, 0.01]} rotation={[0, 0, 0.1]}>
                  <capsuleGeometry args={[0.072, 0.38, 6, 10]} />
                  <meshStandardMaterial color={palette.hairWave} roughness={0.48} />
                </mesh>
                <mesh position={[0.095, -0.28, 0.01]} rotation={[0, 0, -0.1]}>
                  <capsuleGeometry args={[0.072, 0.38, 6, 10]} />
                  <meshStandardMaterial color={palette.hairWave} roughness={0.48} />
                </mesh>
              </group>
              {/* Delicate lavender & silver hair clip matching outfit */}
              <mesh position={[0.142, 0.11, 0.05]} rotation={[0.18, 0.32, -0.4]}>
                <boxGeometry args={[0.062, 0.02, 0.02]} />
                <meshStandardMaterial color={palette.lavender} roughness={0.35} />
              </mesh>
            </>
          ) : (
            /* HIM: Dark, naturally wavy & slightly messy voluminous hair w/ loose forehead strands! */
            <>
              <mesh position={[-0.06, 0.135, 0.04]} rotation={[0.1, -0.1, 0.2]}>
                <sphereGeometry args={[0.105, 14, 12]} />
                <meshStandardMaterial color={palette.hairWave} roughness={0.52} />
              </mesh>
              <mesh position={[0.055, 0.145, 0.02]} rotation={[0.15, 0.1, -0.18]}>
                <sphereGeometry args={[0.112, 14, 12]} />
                <meshStandardMaterial color={palette.hair} roughness={0.52} />
              </mesh>
              <mesh position={[0, 0.125, -0.06]}>
                <sphereGeometry args={[0.125, 14, 12]} />
                <meshStandardMaterial color={palette.hairWave} roughness={0.52} />
              </mesh>
              {/* Loose wavy strands falling slightly over forehead */}
              <mesh position={[-0.07, 0.095, 0.132]} rotation={[0.38, -0.18, -0.26]}>
                <coneGeometry args={[0.046, 0.125, 6]} />
                <meshStandardMaterial color={palette.hair} roughness={0.52} />
              </mesh>
              <mesh position={[0.012, 0.102, 0.142]} rotation={[0.42, 0.04, 0.12]}>
                <coneGeometry args={[0.044, 0.12, 6]} />
                <meshStandardMaterial color={palette.hair} roughness={0.52} />
              </mesh>
              <mesh position={[0.088, 0.088, 0.12]} rotation={[0.35, 0.24, 0.28]}>
                <coneGeometry args={[0.044, 0.125, 6]} />
                <meshStandardMaterial color={palette.hair} roughness={0.52} />
              </mesh>
              {/* Tapered wavy side & back hair */}
              <mesh position={[-0.142, -0.03, 0.05]} rotation={[0.04, 0, 0.08]}>
                <capsuleGeometry args={[0.032, 0.09, 6, 8]} />
                <meshStandardMaterial color={palette.hair} roughness={0.52} />
              </mesh>
              <mesh position={[0.142, -0.03, 0.05]} rotation={[0.04, 0, -0.08]}>
                <capsuleGeometry args={[0.032, 0.09, 6, 8]} />
                <meshStandardMaterial color={palette.hair} roughness={0.52} />
              </mesh>
              <group ref={hairBackRef} position={[0, 0.01, -0.12]}>
                <mesh position={[0, -0.06, -0.02]} castShadow>
                  <capsuleGeometry args={[0.118, 0.14, 8, 12]} />
                  <meshStandardMaterial color={palette.hair} roughness={0.52} />
                </mesh>
              </group>
            </>
          )}
        </group>

        {/* ---------- ARTICULATED ARMS (fitted sleeves & subtle silver accessories) ---------- */}
        <group ref={leftArmRef} position={[-shoulderWidth, 1.38, 0]}>
          <mesh position={[0, -0.13, 0]} castShadow>
            <capsuleGeometry args={[isFemale ? 0.044 : 0.055, 0.19, 6, 10]} />
            <meshStandardMaterial color={palette.main} roughness={0.55} />
          </mesh>
          <group ref={leftForearmRef} position={[0, -0.25, 0]}>
            <mesh position={[0, -0.13, 0]} castShadow>
              <capsuleGeometry args={[isFemale ? 0.038 : 0.048, 0.2, 6, 10]} />
              <meshStandardMaterial color={isFemale ? palette.skin : palette.main} roughness={0.56} />
            </mesh>
            {/* Silver watch (Him) / delicate silver bangle (Her) */}
            <mesh position={[0, -0.21, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[isFemale ? 0.042 : 0.052, 0.009, 6, 12]} />
              <meshStandardMaterial color={palette.silver} roughness={0.25} metalness={0.88} />
            </mesh>
            <mesh position={[0, -0.26, 0]}>
              <sphereGeometry args={[isFemale ? 0.037 : 0.044, 10, 10]} />
              <meshStandardMaterial color={palette.skin} roughness={0.56} />
            </mesh>
          </group>
        </group>

        <group ref={rightArmRef} position={[shoulderWidth, 1.38, 0]}>
          <mesh position={[0, -0.13, 0]} castShadow>
            <capsuleGeometry args={[isFemale ? 0.044 : 0.055, 0.19, 6, 10]} />
            <meshStandardMaterial color={palette.main} roughness={0.55} />
          </mesh>
          <group ref={rightForearmRef} position={[0, -0.25, 0]}>
            <mesh position={[0, -0.13, 0]} castShadow>
              <capsuleGeometry args={[isFemale ? 0.038 : 0.048, 0.2, 6, 10]} />
              <meshStandardMaterial color={isFemale ? palette.skin : palette.main} roughness={0.56} />
            </mesh>
            {!isFemale && (
              <mesh position={[0, -0.21, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.052, 0.009, 6, 12]} />
                <meshStandardMaterial color={palette.silver} roughness={0.25} metalness={0.88} />
              </mesh>
            )}
            <mesh position={[0, -0.26, 0]}>
              <sphereGeometry args={[isFemale ? 0.037 : 0.044, 10, 10]} />
              <meshStandardMaterial color={palette.skin} roughness={0.56} />
            </mesh>
          </group>
        </group>

        {/* ---------- ARTICULATED LEGS & FANTASY BOOTS ---------- */}
        <group ref={leftLegRef} position={[-hipWidth, 0.9, 0]}>
          <mesh position={[0, -0.21, 0]} castShadow>
            <capsuleGeometry args={[isFemale ? 0.06 : 0.069, 0.3, 6, 12]} />
            <meshStandardMaterial color={isFemale ? palette.leggings : palette.trousers} roughness={0.68} />
          </mesh>
          <group ref={leftShinRef} position={[0, -0.43, 0]}>
            <mesh position={[0, -0.2, 0]} castShadow>
              <capsuleGeometry args={[isFemale ? 0.054 : 0.062, 0.3, 6, 12]} />
              <meshStandardMaterial color={palette.boots} roughness={0.44} metalness={0.16} />
            </mesh>
            <mesh position={[0, -0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[isFemale ? 0.058 : 0.066, 0.01, 6, 14]} />
              <meshStandardMaterial color={palette.silver} roughness={0.28} metalness={0.84} />
            </mesh>
            <mesh position={[0, -0.4, 0.045]} castShadow>
              <boxGeometry args={[0.114, 0.074, 0.218]} />
              <meshStandardMaterial color={palette.boots} roughness={0.42} />
            </mesh>
          </group>
        </group>

        <group ref={rightLegRef} position={[hipWidth, 0.9, 0]}>
          <mesh position={[0, -0.21, 0]} castShadow>
            <capsuleGeometry args={[isFemale ? 0.06 : 0.069, 0.3, 6, 12]} />
            <meshStandardMaterial color={isFemale ? palette.leggings : palette.trousers} roughness={0.68} />
          </mesh>
          <group ref={rightShinRef} position={[0, -0.43, 0]}>
            <mesh position={[0, -0.2, 0]} castShadow>
              <capsuleGeometry args={[isFemale ? 0.054 : 0.062, 0.3, 6, 12]} />
              <meshStandardMaterial color={palette.boots} roughness={0.44} metalness={0.16} />
            </mesh>
            <mesh position={[0, -0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[isFemale ? 0.058 : 0.066, 0.01, 6, 14]} />
              <meshStandardMaterial color={palette.silver} roughness={0.28} metalness={0.84} />
            </mesh>
            <mesh position={[0, -0.4, 0.045]} castShadow>
              <boxGeometry args={[0.114, 0.074, 0.218]} />
              <meshStandardMaterial color={palette.boots} roughness={0.42} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
