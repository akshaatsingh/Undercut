"use client";

import { useRef, type MutableRefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { F1CarModel } from "@/components/three/F1CarModel";
import type { TeamSpec } from "@/types/f1";

interface HeroCarCanvasProps {
  scrollProgressRef: MutableRefObject<number>;
  team: TeamSpec;
  reducedMotion: boolean;
  isActive: boolean;
}

function HeroScene({
  scrollProgressRef,
  team,
  reducedMotion,
}: Omit<HeroCarCanvasProps, "isActive">) {
  const carGroupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!carGroupRef.current) return;

    const p = scrollProgressRef.current;
    const targetRotY = reducedMotion
      ? -0.58
      : -0.55 +
        p * Math.PI * 1.15 +
        Math.sin(state.clock.elapsedTime * 0.32) * 0.04;
    const targetScale = reducedMotion ? 1.0 : 1.0 + p * 0.22;
    const targetPosY = reducedMotion ? -0.18 : -0.2 + p * 0.16;

    const alpha = Math.min(1, delta * 7);
    carGroupRef.current.rotation.y = THREE.MathUtils.lerp(
      carGroupRef.current.rotation.y,
      targetRotY,
      alpha
    );
    carGroupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(carGroupRef.current.scale.x, targetScale, alpha)
    );
    carGroupRef.current.position.y = THREE.MathUtils.lerp(
      carGroupRef.current.position.y,
      targetPosY,
      alpha
    );
  });

  return (
    <>
      <color attach="background" args={["#050505"]} />
      <fog attach="fog" args={["#050505", 7.5, 17]} />

      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 6, 4]} intensity={2.4} color="#ffffff" />
      <spotLight
        position={[-5, 4, -3]}
        intensity={4.2}
        angle={0.55}
        penumbra={0.8}
        color={team.accentColor}
      />
      <pointLight position={[0, 2.5, 4.5]} intensity={1.4} color="#e0f2fe" />

      <Environment resolution={64}>
        <Lightformer
          form="rect"
          intensity={3.0}
          position={[0, 5, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[9, 3.5, 1]}
          color="#ffffff"
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          position={[-6, 2, 2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[6, 2, 1]}
          color={team.accentColor}
        />
        <Lightformer
          form="rect"
          intensity={1.8}
          position={[6, 2, -2]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[6, 2, 1]}
          color="#f8fafc"
        />
      </Environment>

      <group
        ref={carGroupRef}
        position={[0, -0.2, 0]}
        rotation={[0.03, -0.55, 0]}
      >
        <F1CarModel team={team} spinWheels={!reducedMotion} reducedMotion={reducedMotion} />
      </group>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.21, 0]}>
        <ringGeometry args={[2.55, 2.61, 64]} />
        <meshBasicMaterial color={team.accentColor} transparent opacity={0.42} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.215, 0]}>
        <ringGeometry args={[3.15, 3.17, 64]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.1} />
      </mesh>

      <ContactShadows
        frames={1}
        position={[0, -0.2, 0]}
        opacity={0.7}
        scale={10}
        blur={2.0}
        far={3}
      />
    </>
  );
}

export function HeroCarCanvas({
  scrollProgressRef,
  team,
  reducedMotion,
  isActive,
}: HeroCarCanvasProps) {
  return (
    <Canvas
      frameloop={isActive ? "always" : "never"}
      dpr={[1, 1.25]}
      camera={{ position: [3.8, 1.55, 4.45], fov: 36, near: 0.1, far: 45 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      className="h-full w-full"
    >
      <HeroScene
        scrollProgressRef={scrollProgressRef}
        team={team}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}
