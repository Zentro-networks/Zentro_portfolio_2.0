import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Line } from '@react-three/drei';
import * as THREE from 'three';

function supportsWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
  } catch {
    return false;
  }
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const NetworkGraphMesh: React.FC<{ autoRotate?: boolean; speed?: number }> = ({
  autoRotate = true,
  speed = 0.22,
}) => {
  const groupRef = useRef<THREE.Group>(null);

  const { nodes, edges } = useMemo(() => {
    const pts: Array<[number, number, number]> = [
      [0, 0, 0],
      [-2.1, 1.1, -0.4],
      [2.2, 0.9, -0.6],
      [-1.7, -1.2, 0.5],
      [1.9, -1.0, 0.4],
      [0.1, 1.8, -0.8],
      [-0.2, -1.7, -0.5],
      [3.1, -0.1, -1.2],
      [-3.0, 0.2, -1.0],
      [1.1, 1.4, 0.9],
      [-1.2, 1.3, 0.8],
    ];
    const conns: Array<[number, number]> = [
      [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6],
      [1, 5], [2, 5], [1, 8], [2, 7], [3, 6], [4, 6],
      [0, 9], [0, 10], [9, 2], [10, 1], [7, 4], [8, 3],
    ];
    return { nodes: pts, edges: conns };
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    if (autoRotate) {
      groupRef.current.rotation.y += delta * speed * 0.5;
    }
    const targetX = state.pointer.y * 0.15;
    const targetY = state.pointer.x * 0.22;
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, 0.04);
    if (!autoRotate) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetY, 0.04);
    }
  });

  return (
    <group ref={groupRef}>
      {edges.map(([a, b], idx) => (
        <Line
          key={idx}
          points={[nodes[a], nodes[b]]}
          color={idx % 2 === 0 ? '#00A99D' : '#087F7B'}
          lineWidth={1.4}
          transparent
          opacity={0.48}
        />
      ))}
      {nodes.map((pos, idx) => (
        <Float key={idx} speed={1.5} rotationIntensity={0.2} floatIntensity={0.35}>
          <mesh position={pos}>
            <sphereGeometry args={[idx === 0 ? 0.24 : 0.1, 20, 20]} />
            <meshStandardMaterial
              color={idx === 0 ? '#00A99D' : '#5CBAB5'}
              emissive={idx === 0 ? '#00A99D' : '#087F7B'}
              emissiveIntensity={idx === 0 ? 1.4 : 0.7}
              roughness={0.2}
              metalness={0.6}
            />
          </mesh>
        </Float>
      ))}
    </group>
  );
};

export interface NetworkHero3DProps {
  className?: string;
  autoRotate?: boolean;
  speed?: number;
  fallbackImage?: string;
}

export const NetworkHero3D: React.FC<NetworkHero3DProps> = ({
  className = '',
  autoRotate = true,
  speed = 0.22,
}) => {
  const [canRender3D, setCanRender3D] = useState(false);

  useEffect(() => {
    const isMobile = window.innerWidth < 640;
    if (supportsWebGL() && !prefersReducedMotion() && !isMobile) {
      setCanRender3D(true);
    }
  }, []);

  if (!canRender3D) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#040C0D] via-[#071415] to-[#083836] ${className}`}
        aria-hidden="true"
      >
        <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_65%_35%,#00A99D_0%,transparent_55%)]" />
      </div>
    );
  }

  return (
    <div className={`relative ${className}`} aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 6.2], fov: 48 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.6} />
        <pointLight position={[5, 5, 5]} intensity={1.5} color="#00A99D" />
        <pointLight position={[-5, -4, 3]} intensity={0.8} color="#087F7B" />
        <NetworkGraphMesh autoRotate={autoRotate} speed={speed} />
      </Canvas>
    </div>
  );
};

export interface DeviceMockup3DProps {
  screenshotUrl: string;
  title: string;
  device?: 'desktop' | 'tablet' | 'mobile';
  className?: string;
}

export const DeviceMockupFrame: React.FC<DeviceMockup3DProps> = ({
  screenshotUrl,
  title,
  device = 'desktop',
  className = '',
}) => {
  const frameClass =
    device === 'mobile'
      ? 'max-w-[280px] rounded-[28px] border-[6px] border-[#17282A] p-1.5 bg-[#040C0D]'
      : device === 'tablet'
      ? 'max-w-[540px] rounded-[22px] border-[6px] border-[#17282A] p-2 bg-[#040C0D]'
      : 'w-full rounded-2xl border border-[#00A99D]/25 bg-[#071415] p-2';

  return (
    <div
      className={`mx-auto shadow-[0_24px_60px_-15px_rgba(0,169,157,0.22)] transition-transform duration-500 hover:-translate-y-1 ${frameClass} ${className}`}
    >
      {device === 'desktop' && (
        <div className="flex items-center gap-1.5 px-3 pb-2 border-b border-white/10">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
          <span className="ml-2 text-[11px] font-mono text-white/50 truncate">{title}</span>
        </div>
      )}
      <div className="overflow-hidden rounded-xl bg-[#040C0D] flex items-center justify-center">
        <img
          src={screenshotUrl}
          alt={title}
          loading="lazy"
          className="w-full h-auto max-h-[520px] object-contain"
        />
      </div>
    </div>
  );
};
