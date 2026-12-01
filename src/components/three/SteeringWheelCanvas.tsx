"use client";

import { useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls, Text } from "@react-three/drei";
import * as THREE from "three";
import {
  applySteeringWheelFocusTransparency,
  createRB22SteeringWheelInstance,
} from "@/lib/rb22Loader";

export interface SteeringControlHotspot {
  id: string;
  index: number;
  label: string;
  position: [number, number, number];
}

interface SteeringWheelCanvasProps {
  hotspots: SteeringControlHotspot[];
  activeControlId: string;
  accentColor: string;
  onSelectControl: (id: string) => void;
  reducedMotion: boolean;
  isActive: boolean;
}

function SteeringWheelScene({
  hotspots,
  activeControlId,
  accentColor,
  onSelectControl,
  reducedMotion,
}: Omit<SteeringWheelCanvasProps, "isActive">) {
  const mountRef = useRef<THREE.Group>(null);
  const wheelRootRef = useRef<THREE.Group | null>(null);
  const rigRef = useRef<THREE.Group>(null);

  useEffect(() => {
    let mounted = true;
    const mount = mountRef.current;

    createRB22SteeringWheelInstance().then((g) => {
      if (!mounted || !mount) return;
      wheelRootRef.current = g;
      applySteeringWheelFocusTransparency(g, false);
      mount.add(g);
    });

    return () => {
      mounted = false;
      if (mount && wheelRootRef.current) {
        mount.remove(wheelRootRef.current);
      }
      wheelRootRef.current = null;
    };
  }, []);

  useFrame((state, delta) => {
    if (!rigRef.current || reducedMotion) return;
    const t = state.clock.elapsedTime;
    rigRef.current.rotation.y = THREE.MathUtils.lerp(
      rigRef.current.rotation.y,
      Math.sin(t * 0.4) * 0.08,
      Math.min(1, delta * 3)
    );
    rigRef.current.rotation.x = THREE.MathUtils.lerp(
      rigRef.current.rotation.x,
      -0.06 + Math.cos(t * 0.35) * 0.03,
      Math.min(1, delta * 3)
    );
  });

  return (
    <>
      <color attach="background" args={["#070709"]} />
      <ambientLight intensity={0.95} />
      <directionalLight position={[2, 3, 5]} intensity={2.6} color="#ffffff" />
      <spotLight
        position={[-3, 2, 3]}
        intensity={3.2}
        angle={0.55}
        penumbra={0.8}
        color={accentColor}
      />
      <pointLight position={[0, -1.5, 2.5]} intensity={1.4} color="#cbd5e1" />

      <Environment resolution={128}>
        <Lightformer
          form="rect"
          intensity={3.2}
          position={[0, 4, 2]}
          rotation={[Math.PI / 3, 0, 0]}
          scale={[6, 2, 1]}
          color="#ffffff"
        />
        <Lightformer
          form="rect"
          intensity={2}
          position={[-4, 1, 2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[4, 2, 1]}
          color={accentColor}
        />
      </Environment>

      <group ref={rigRef} scale={7.8}>
        <group ref={mountRef} />

        {/* Pure WebGL Interactive Clickable Badges & Highlight Rings (zero DOM portal unmount races) */}
        {hotspots.map((spot) => {
          const active = spot.id === activeControlId;
          const isRearPaddle = spot.position[2] < 0;
          return (
            <group key={spot.id} position={spot.position}>
              {/* Clickable Hit Disc */}
              <mesh
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectControl(spot.id);
                }}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  onSelectControl(spot.id);
                }}
              >
                <sphereGeometry args={[active ? 0.014 : 0.0095, 16, 16]} />
                <meshStandardMaterial
                  color={active ? accentColor : "#121318"}
                  emissive={active ? accentColor : "#ffffff"}
                  emissiveIntensity={active ? 0.9 : 0.15}
                  transparent
                  opacity={active ? 0.65 : 0.85}
                />
              </mesh>

              {/* Outer Ring */}
              <mesh rotation={[0, isRearPaddle ? Math.PI : 0, 0]}>
                <ringGeometry
                  args={[active ? 0.0155 : 0.01, active ? 0.0195 : 0.0125, 24]}
                />
                <meshBasicMaterial
                  color={active ? accentColor : "#ffffff"}
                  side={THREE.DoubleSide}
                  transparent
                  opacity={active ? 0.95 : 0.75}
                />
              </mesh>

              {/* WebGL Number Badge */}
              <Text
                position={[0, 0, isRearPaddle ? -0.012 : 0.012]}
                rotation={[0, isRearPaddle ? Math.PI : 0, 0]}
                fontSize={active ? 0.011 : 0.0085}
                color="#ffffff"
                anchorX="center"
                anchorY="middle"
                outlineWidth={0.0015}
                outlineColor="#000000"
              >
                {String(spot.index).padStart(2, "0")}
              </Text>
            </group>
          );
        })}
      </group>

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={(2 * Math.PI) / 3}
      />
    </>
  );
}

export function SteeringWheelCanvas(props: SteeringWheelCanvasProps) {
  return (
    <Canvas
      frameloop={props.isActive ? "always" : "never"}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.08, 2.75], fov: 36, near: 0.05, far: 25 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      className="h-full w-full"
    >
      <SteeringWheelScene {...props} />
    </Canvas>
  );
}
