'use client';

import React, { useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, MeshDistortMaterial, Torus, Sphere, Float, Stars } from '@react-three/drei';
import * as THREE from 'three';

/* ── Glowing orb at the center ── */
function CoreOrb() {
  const meshRef = useRef();
  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 1.4) * 0.04);
    }
  });
  return (
    <group>
      {/* Outer glow shell */}
      <mesh>
        <sphereGeometry args={[0.72, 32, 32]} />
        <meshStandardMaterial
          color="#f59e0b"
          transparent
          opacity={0.07}
          side={THREE.BackSide}
          emissive="#f59e0b"
          emissiveIntensity={2}
        />
      </mesh>
      {/* Main orb */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.46, 64, 64]} />
        <MeshDistortMaterial
          color="#fbbf24"
          emissive="#f59e0b"
          emissiveIntensity={1.2}
          roughness={0.1}
          metalness={0.85}
          distort={0.15}
          speed={2}
        />
      </mesh>
    </group>
  );
}

/* ── Single orbital ring ── */
function OrbitalRing({ radius, tube, rotationAxis, speed, color, opacity = 0.75 }) {
  const groupRef = useRef();
  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation[rotationAxis] = clock.elapsedTime * speed;
    }
  });
  return (
    <group ref={groupRef}>
      <Torus args={[radius, tube, 2, 128]}>
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.85}
          metalness={0.9}
          roughness={0.05}
          transparent
          opacity={opacity}
        />
      </Torus>
    </group>
  );
}

/* ── Tilted ring wrapper for independent axis tilt ── */
function TiltedRing({ tiltX = 0, tiltZ = 0, radius, tube, speed, color, opacity }) {
  return (
    <group rotation={[tiltX, 0, tiltZ]}>
      <OrbitalRing
        radius={radius}
        tube={tube}
        rotationAxis="y"
        speed={speed}
        color={color}
        opacity={opacity}
      />
    </group>
  );
}

/* ── Small mentor node orbiting a ring ── */
function MentorNode({ ringRadius, tiltX, tiltZ, speed, offset, color }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * speed + offset;
    const x = Math.cos(t) * ringRadius;
    const z = Math.sin(t) * ringRadius;
    if (ref.current) {
      ref.current.position.set(x, 0, z);
    }
  });
  return (
    <group rotation={[tiltX, 0, tiltZ]}>
      <mesh ref={ref}>
        <sphereGeometry args={[0.085, 16, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={2.5}
          roughness={0}
          metalness={1}
        />
      </mesh>
    </group>
  );
}

/* ── Outer particle field ── */
function FloatingParticles() {
  const count = 120;
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 2.2 + Math.random() * 2.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3 + 0] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, []);

  const geoRef = useRef();
  useFrame(({ clock }) => {
    if (geoRef.current) {
      geoRef.current.rotation.y = clock.elapsedTime * 0.04;
      geoRef.current.rotation.x = clock.elapsedTime * 0.018;
    }
  });

  return (
    <group ref={geoRef}>
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#f59e0b"
          size={0.028}
          sizeAttenuation
          transparent
          opacity={0.55}
        />
      </points>
    </group>
  );
}

/* ── Slowly rotating outer shell ── */
function OuterShell() {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = clock.elapsedTime * 0.08;
      ref.current.rotation.x = Math.sin(clock.elapsedTime * 0.12) * 0.15;
    }
  });
  return (
    <group ref={ref}>
      {/* Equatorial ring */}
      <TiltedRing tiltX={Math.PI / 2}  tiltZ={0}            radius={1.55} tube={0.008} speed={0.28}  color="#f59e0b" opacity={0.65} />
      {/* Tilted ring 1 */}
      <TiltedRing tiltX={Math.PI / 3}  tiltZ={Math.PI / 6}  radius={1.55} tube={0.006} speed={-0.20} color="#60a5fa" opacity={0.50} />
      {/* Tilted ring 2 */}
      <TiltedRing tiltX={Math.PI / 6}  tiltZ={-Math.PI / 3} radius={1.55} tube={0.006} speed={0.16}  color="#a78bfa" opacity={0.45} />
      {/* Mentor orbiting nodes */}
      <MentorNode ringRadius={1.55} tiltX={Math.PI / 2}  tiltZ={0}            speed={0.28}  offset={0}              color="#f59e0b" />
      <MentorNode ringRadius={1.55} tiltX={Math.PI / 3}  tiltZ={Math.PI / 6}  speed={-0.20} offset={Math.PI}        color="#60a5fa" />
      <MentorNode ringRadius={1.55} tiltX={Math.PI / 6}  tiltZ={-Math.PI / 3} speed={0.16}  offset={Math.PI / 2}   color="#a78bfa" />
      <MentorNode ringRadius={1.55} tiltX={Math.PI / 2}  tiltZ={0}            speed={0.28}  offset={Math.PI * 1.5} color="#34d399" />
    </group>
  );
}

/* ── Scene root ── */
function Scene() {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.3} />
      <pointLight position={[0, 0, 0]} intensity={4} color="#f59e0b" distance={6} decay={2} />
      <pointLight position={[3, 2, 2]} intensity={1.5} color="#60a5fa" distance={8} decay={2} />
      <pointLight position={[-3, -2, -2]} intensity={1} color="#a78bfa" distance={8} decay={2} />
      <directionalLight position={[0, 5, 5]} intensity={0.6} />

      {/* Components */}
      <Float speed={1.2} rotationIntensity={0.08} floatIntensity={0.15}>
        <CoreOrb />
        <OuterShell />
      </Float>
      <FloatingParticles />
    </>
  );
}

/* ── Exported component ── */
export function KairosLogo3D({ size = 440 }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        maxWidth: '90vw',
        maxHeight: '90vw',
        position: 'relative',
      }}
    >
      {/* Outer radial glow behind canvas */}
      <div
        style={{
          position: 'absolute',
          inset: '15%',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(245,158,11,0.22) 0%, transparent 70%)',
          filter: 'blur(32px)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />
      <Canvas
        style={{ position: 'relative', zIndex: 1 }}
        camera={{ position: [0, 0, 4.2], fov: 42 }}
        dpr={[1, 1.5]}
        performance={{ min: 0.5 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
    </div>
  );
}
