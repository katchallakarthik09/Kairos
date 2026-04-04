import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls } from '@react-three/drei';
import { Avatar } from './Avatar';

export function AvatarCanvas({ isSpeaking, imageUrl, accentColor }) {
  return (
    <div className="w-full h-full absolute inset-0 touch-none">
      <Canvas camera={{ position: [0, 0, 3.6], fov: 42 }} gl={{ alpha: true }} style={{ background: 'transparent' }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[2, 4, 3]} intensity={1.2} color="#ffffff" />
        <pointLight position={[-3, 2, 2]} intensity={1.0} color={accentColor || '#F5A623'} />
        <pointLight position={[3, -2, 1]} intensity={0.4} color="#ffffff" />

        <Suspense fallback={null}>
          <Avatar isSpeaking={isSpeaking} imageUrl={imageUrl} accentColor={accentColor} position={[0, 0, 0]} />
        </Suspense>

        <Environment preset="city" />
        <OrbitControls enableZoom={false} enablePan={false} autoRotate={false} />
      </Canvas>
    </div>
  );
}
