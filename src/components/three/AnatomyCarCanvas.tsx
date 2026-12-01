"use client";

import { useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { F1CarModel } from "@/components/three/F1CarModel";
import type { CarPartSpec, TeamSpec } from "@/types/f1";

interface AnatomyCarCanvasProps {
  activePart: CarPartSpec;
  team: TeamSpec;
  reducedMotion: boolean;
  isActive: boolean;
}

function AnatomyScene({
  activePart,
  team,
  reducedMotion,
}: Omit<AnatomyCarCanvasProps, "isActive">) {
  const targetLookAt = useRef(new THREE.Vector3(...activePart.focusTarget));
  const desiredCamPos = useRef(new THREE.Vector3(...activePart.cameraPosition));
  const desiredLook = useRef(new THREE.Vector3(...activePart.focusTarget));
  const pulseRingRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    desiredCamPos.current.set(...activePart.cameraPosition);
    desiredLook.current.set(...activePart.focusTarget);
  }, [activePart]);

  useFrame((state, delta) => {
    const cam = state.camera;
    const lerpSpeed = reducedMotion ? 1 : Math.min(1, delta * 4.2);

    const driftX = reducedMotion
      ? 0
      : Math.sin(state.clock.elapsedTime * 0.5) * 0.035;
    const driftY = reducedMotion
      ? 0
      : Math.cos(state.clock.elapsedTime * 0.4) * 0.02;

    cam.position.x = THREE.MathUtils.lerp(
      cam.position.x,
      desiredCamPos.current.x + driftX,
      lerpSpeed
    );
    cam.position.y = THREE.MathUtils.lerp(
      cam.position.y,
      desiredCamPos.current.y + driftY,
      lerpSpeed
    );
    cam.position.z = THREE.MathUtils.lerp(
      cam.position.z,
      desiredCamPos.current.z,
      lerpSpeed
    );

    targetLookAt.current.lerp(desiredLook.current, lerpSpeed);
    cam.lookAt(targetLookAt.current);

    if (pulseRingRef.current && !reducedMotion) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 3.2) * 0.14;
      pulseRingRef.current.scale.setScalar(s);
    }
  });

  return (
    <>
      <color attach="background" args={["#050505"]} />
      <fog attach="fog" args={["#050505", 7, 16]} />

      <ambientLight intensity={0.65} />
      <directionalLight position={[4, 6, 4]} intensity={2.4} color="#ffffff" />
      <spotLight
        position={[-4, 4, -3]}
        intensity={3.8}
        angle={0.6}
        penumbra={0.85}
        color={team.accentColor}
      />
      <pointLight
        position={activePart.focusTarget}
        intensity={2.2}
        distance={2.8}
        color={team.accentColor}
      />

      <Environment resolution={64}>
        <Lightformer
          form="rect"
          intensity={3.0}
          position={[0, 5, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[8, 3, 1]}
          color="#ffffff"
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          position={[-6, 2, 2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[6, 2, 1]}
          color={team.accentColor}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          position={[6, 2, -2]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[6, 2, 1]}
          color="#cbd5e1"
        />
      </Environment>

      <F1CarModel
        team={team}
        activePart={activePart.id}
        xrayShell={Boolean(activePart.xrayShell)}
        reducedMotion={reducedMotion}
      />

      {/* Focused part telemetry beacon */}
      <group position={activePart.focusTarget}>
        <mesh>
          <sphereGeometry args={[0.04, 16, 16]} />
          <meshBasicMaterial color={team.accentColor} transparent opacity={0.9} />
        </mesh>
        <mesh ref={pulseRingRef} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.11, 0.135, 32]} />
          <meshBasicMaterial
            color={team.accentColor}
            side={THREE.DoubleSide}
            transparent
            opacity={0.7}
          />
        </mesh>
      </group>

      <ContactShadows
        frames={1}
        position={[0, -0.02, 0]}
        opacity={0.68}
        scale={10}
        blur={2.0}
        far={2.5}
      />
    </>
  );
}

export function AnatomyCarCanvas({
  activePart,
  team,
  reducedMotion,
  isActive,
}: AnatomyCarCanvasProps) {
  return (
    <Canvas
      frameloop={isActive ? "always" : "never"}
      dpr={[1, 1.25]}
      camera={{ position: [2.05, 0.92, 4.15], fov: 38, near: 0.1, far: 45 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      className="h-full w-full"
    >
      <AnatomyScene
        activePart={activePart}
        team={team}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}
