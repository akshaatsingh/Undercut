"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import {
  applyRB22TireWear,
  createRB22TireInstance,
  TIRE_COMPOUND_COLORS,
  type TireCompoundId,
} from "@/lib/rb22Loader";

interface TireCanvasProps {
  compound: TireCompoundId;
  wearPercent: number;
  reducedMotion: boolean;
  isActive: boolean;
}

/**
 * Creates a procedural 512x512 rubber tread + bump CanvasTexture specific
 * to each compound (glossy slick vs satin slick vs matte slick vs V-chevron
 * Intermediate vs deep 4-channel Full Wet).
 */
function createCompoundTreadTexture(
  compound: TireCompoundId,
  wearPercent: number
): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const size = 512;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = colorCanvas.height = size;
  const cCtx = colorCanvas.getContext("2d")!;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d")!;

  // Base rubber tone & wear marbling
  const wear = Math.min(1, Math.max(0, wearPercent / 100));
  const baseTone =
    compound === "soft"
      ? "#151619"
      : compound === "medium"
        ? "#191a1e"
        : compound === "hard"
          ? "#202228"
          : "#131518";
  cCtx.fillStyle = baseTone;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = "#d4d4d4";
  bCtx.fillRect(0, 0, size, size);

  // Subtle rubber grain / wear streaks
  for (let i = 0; i < 180; i++) {
    const y = (i / 180) * size;
    cCtx.fillStyle =
      i % 2 === 0
        ? `rgba(255,255,255,${0.015 + wear * 0.045})`
        : "rgba(0,0,0,0.12)";
    cCtx.fillRect(0, y, size, 1.5);
  }

  // Compound accent wear-indicator ribs on dry slicks
  if (compound === "soft" || compound === "medium" || compound === "hard") {
    const col = TIRE_COMPOUND_COLORS[compound];
    cCtx.fillStyle = col;
    cCtx.globalAlpha = 0.72 - wear * 0.45;
    cCtx.fillRect(size * 0.12, 0, 10, size);
    cCtx.fillRect(size * 0.86, 0, 10, size);
    cCtx.globalAlpha = 1;
  }

  // Sculpted directional V-grooves for Intermediate
  if (compound === "intermediate") {
    cCtx.strokeStyle = "#040507";
    cCtx.lineWidth = 14;
    bCtx.strokeStyle = "#181818";
    bCtx.lineWidth = 16;

    for (let i = 0; i < 16; i++) {
      const y = (i / 16) * size;
      // Left chevron
      cCtx.beginPath();
      cCtx.moveTo(size * 0.48, y);
      cCtx.lineTo(size * 0.05, y + 36);
      cCtx.stroke();
      bCtx.beginPath();
      bCtx.moveTo(size * 0.48, y);
      bCtx.lineTo(size * 0.05, y + 36);
      bCtx.stroke();

      // Right chevron
      cCtx.beginPath();
      cCtx.moveTo(size * 0.52, y + 16);
      cCtx.lineTo(size * 0.95, y + 52);
      cCtx.stroke();
      bCtx.beginPath();
      bCtx.moveTo(size * 0.52, y + 16);
      bCtx.lineTo(size * 0.95, y + 52);
      bCtx.stroke();
    }
  }

  // Deep longitudinal + diagonal monsoon evacuation channels for Full Wet
  if (compound === "wet") {
    cCtx.fillStyle = "#030406";
    bCtx.fillStyle = "#080808";
    [0.24, 0.41, 0.59, 0.76].forEach((xPct) => {
      cCtx.fillRect(size * xPct - 11, 0, 22, size);
      bCtx.fillRect(size * xPct - 12, 0, 24, size);
    });

    cCtx.strokeStyle = "#030406";
    cCtx.lineWidth = 18;
    bCtx.strokeStyle = "#0c0c0c";
    bCtx.lineWidth = 20;

    for (let i = 0; i < 14; i++) {
      const y = (i / 14) * size;
      cCtx.beginPath();
      cCtx.moveTo(size * 0.48, y);
      cCtx.lineTo(0, y + 40);
      cCtx.moveTo(size * 0.52, y);
      cCtx.lineTo(size, y + 40);
      cCtx.stroke();

      bCtx.beginPath();
      bCtx.moveTo(size * 0.48, y);
      bCtx.lineTo(0, y + 40);
      bCtx.moveTo(size * 0.52, y);
      bCtx.lineTo(size, y + 40);
      bCtx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1, 2);
  map.colorSpace = THREE.SRGBColorSpace;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(1, 2);

  return { map, bump };
}

/**
 * Physical 3D tread lugs & channels sized to the exact outer RB22 tire radius (0.354m)
 * so Intermediate and Full Wet grooves stand out dramatically in 3D silhouette.
 */
function TireTreadSleeve({
  compound,
  wearPercent,
}: {
  compound: TireCompoundId;
  wearPercent: number;
}) {
  const textures = useMemo(
    () => createCompoundTreadTexture(compound, wearPercent),
    [compound, wearPercent]
  );

  const angles = useMemo(
    () => Array.from({ length: 28 }, (_, i) => (i / 28) * Math.PI * 2),
    []
  );

  // Outer RB22 tire radius is ~0.354m (slightly elliptical due to camber)
  const treadRadius = 0.354;
  const isSlick =
    compound === "soft" || compound === "medium" || compound === "hard";
  const isWet = compound === "wet";

  const roughness =
    compound === "soft"
      ? 0.32 + (wearPercent / 100) * 0.38
      : compound === "medium"
        ? 0.52 + (wearPercent / 100) * 0.32
        : compound === "hard"
          ? 0.76 + (wearPercent / 100) * 0.18
          : 0.58;

  return (
    <group name="compound-tread-assembly">
      {/* Fitted rubber tread band hugging the RB22 tire carcass */}
      <mesh rotation={[0, 0, Math.PI / 2]} scale={[1, 0.96, 1.03]}>
        <cylinderGeometry args={[treadRadius, treadRadius, 0.32, 48, 1, true]} />
        <meshStandardMaterial
          map={textures.map}
          bumpMap={textures.bump}
          bumpScale={isSlick ? 0.004 : isWet ? 0.035 : 0.025}
          roughness={roughness}
          metalness={0.08}
        />
      </mesh>

      {/* Physical 3D raised tread blocks / rain ribs for Intermediate & Full Wet */}
      {!isSlick && (
        <group scale={[1, 1.035, 0.965]}>
          {isWet &&
            [-0.085, -0.028, 0.028, 0.085].map((xPos) => (
              <mesh
                key={`wet-channel-${xPos}`}
                position={[xPos, 0, 0]}
                rotation={[0, Math.PI / 2, 0]}
              >
                <torusGeometry args={[treadRadius + 0.002, 0.007, 8, 56]} />
                <meshStandardMaterial color="#030406" roughness={0.95} />
              </mesh>
            ))}

          {angles.map((theta, idx) => {
            const y = Math.cos(theta) * (treadRadius + 0.003);
            const z = Math.sin(theta) * (treadRadius + 0.003);
            return (
              <group
                key={`block-${idx}`}
                position={[0, y, z]}
                rotation={[theta, 0, 0]}
              >
                <mesh
                  position={[-0.085, 0, 0]}
                  rotation={[0, isWet ? 0.42 : 0.65, 0]}
                >
                  <boxGeometry
                    args={[isWet ? 0.13 : 0.11, 0.008, isWet ? 0.02 : 0.014]}
                  />
                  <meshStandardMaterial color="#050608" roughness={0.95} />
                </mesh>
                <mesh
                  position={[0.085, 0, 0]}
                  rotation={[0, isWet ? -0.42 : -0.65, 0]}
                >
                  <boxGeometry
                    args={[isWet ? 0.13 : 0.11, 0.008, isWet ? 0.02 : 0.014]}
                  />
                  <meshStandardMaterial color="#050608" roughness={0.95} />
                </mesh>
              </group>
            );
          })}
        </group>
      )}
    </group>
  );
}

function TireScene({
  compound,
  wearPercent,
  reducedMotion,
}: Omit<TireCanvasProps, "isActive">) {
  const mountRef = useRef<THREE.Group>(null);
  const tireRootRef = useRef<THREE.Group | null>(null);
  const spinRef = useRef<THREE.Group>(null);
  const stripeRef = useRef<THREE.MeshStandardMaterial>(null);
  const wearRef = useRef(wearPercent);

  useEffect(() => {
    let mounted = true;
    const mount = mountRef.current;

    createRB22TireInstance().then((group) => {
      if (!mounted || !mount) return;
      tireRootRef.current = group;
      applyRB22TireWear(group, wearRef.current);
      mount.add(group);
    });

    return () => {
      mounted = false;
      if (mount && tireRootRef.current) {
        mount.remove(tireRootRef.current);
      }
      tireRootRef.current = null;
    };
  }, []);

  useEffect(() => {
    wearRef.current = wearPercent;
    const hex = TIRE_COMPOUND_COLORS[compound];
    if (tireRootRef.current) {
      applyRB22TireWear(tireRootRef.current, wearPercent);
    }
    if (stripeRef.current) {
      stripeRef.current.color.set(hex);
      stripeRef.current.emissive.set(hex);
    }
  }, [compound, wearPercent]);

  useFrame((_, delta) => {
    if (!spinRef.current || reducedMotion) return;
    spinRef.current.rotation.x += delta * 0.75;
  });

  const compoundColor = TIRE_COMPOUND_COLORS[compound];

  return (
    <>
      <color attach="background" args={["#070709"]} />
      <ambientLight intensity={0.78} />
      <directionalLight position={[3, 4, 3]} intensity={2.6} color="#ffffff" />
      <spotLight
        position={[-3, 3, -2]}
        intensity={3.5}
        angle={0.55}
        penumbra={0.85}
        color={compoundColor}
      />

      <Environment resolution={128}>
        <Lightformer
          form="rect"
          intensity={3}
          position={[0, 4, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[6, 2, 1]}
          color="#ffffff"
        />
        <Lightformer
          form="rect"
          intensity={2}
          position={[-4, 1, 2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[4, 2, 1]}
          color={compoundColor}
        />
      </Environment>

      {/* Real RB22 18-inch Wheel + Fitted Compound Rubber Tread Sleeve + Sidewall Band */}
      <group rotation={[0, -0.68, 0]} scale={2.45}>
        <group ref={spinRef}>
          <group ref={mountRef} />
          <TireTreadSleeve compound={compound} wearPercent={wearPercent} />

          {/* Outer Pirelli-style Sidewall Compound Band */}
          <mesh position={[0.188, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.282, 0.012, 12, 48]} />
            <meshStandardMaterial
              ref={stripeRef}
              color={compoundColor}
              emissive={compoundColor}
              emissiveIntensity={0.65}
              roughness={0.3}
            />
          </mesh>
        </group>
      </group>

      <ContactShadows
        frames={1}
        position={[0, -0.94, 0]}
        opacity={0.75}
        scale={5}
        blur={2.0}
        far={2.5}
      />

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={(3 * Math.PI) / 4}
      />
    </>
  );
}

export function TireCanvas(props: TireCanvasProps) {
  return (
    <Canvas
      frameloop={props.isActive ? "always" : "never"}
      dpr={[1, 1.5]}
      camera={{ position: [1.95, 0.55, 2.1], fov: 36, near: 0.1, far: 25 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      className="h-full w-full"
    >
      <TireScene
        compound={props.compound}
        wearPercent={props.wearPercent}
        reducedMotion={props.reducedMotion}
      />
    </Canvas>
  );
}
