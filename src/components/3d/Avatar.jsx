import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

// Accept imageUrl as a prop so each mentor gets THEIR OWN image
export function Avatar({ isSpeaking, imageUrl = '/kalam_portrait.png', accentColor = '#F5A623', ...props }) {
  const groupRef  = useRef();
  const ring1Ref  = useRef();
  const ring2Ref  = useRef();
  const ring3Ref  = useRef();
  const glowRef   = useRef();

  const texture = useTexture(imageUrl);

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(t * 0.9) * 0.07;
    }
    if (ring1Ref.current) ring1Ref.current.rotation.z += isSpeaking ? 0.025 : 0.004;
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= isSpeaking ? 0.018 : 0.003;
      ring2Ref.current.rotation.x = Math.sin(t * 0.6) * 0.3;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.z += isSpeaking ? 0.012 : 0.002;
      ring3Ref.current.rotation.y = Math.sin(t * 0.4) * 0.4;
    }
    if (glowRef.current) {
      glowRef.current.material.opacity = THREE.MathUtils.lerp(
        glowRef.current.material.opacity,
        isSpeaking ? 0.18 + Math.sin(t * 12) * 0.08 : 0.06,
        0.08
      );
    }
  });

  return (
    <group ref={groupRef} {...props}>
      {/* Glow disc — tighter */}
      <mesh ref={glowRef} position={[0, 0, -0.25]}>
        <circleGeometry args={[1.2, 64]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.08} side={THREE.DoubleSide} />
      </mesh>

      {/* Outer orbit ring */}
      <mesh ref={ring3Ref} position={[0, 0, -0.15]}>
        <torusGeometry args={[1.25, 0.006, 16, 128]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={isSpeaking ? 1.2 : 0.3} transparent opacity={0.4} />
      </mesh>

      {/* Middle ring */}
      <mesh ref={ring2Ref} position={[0, 0, -0.1]}>
        <torusGeometry args={[1.05, 0.009, 16, 128]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={isSpeaking ? 4 : 1.5} />
      </mesh>

      {/* Inner ring */}
      <mesh ref={ring1Ref} position={[0, 0, -0.05]}>
        <torusGeometry args={[0.92, 0.013, 16, 128]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={isSpeaking ? 6 : 2} wireframe />
      </mesh>

      {/* Portrait — perfectly sized circular mask */}
      <mesh>
        <circleGeometry args={[0.9, 64]} />
        <meshStandardMaterial map={texture} transparent roughness={0.15} metalness={0.2} emissive="#ffffff" emissiveIntensity={isSpeaking ? 0.15 : 0.04} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
