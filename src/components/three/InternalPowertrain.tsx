"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { CarPartId } from "@/types/f1";

interface InternalPowertrainProps {
  activePart: CarPartId | null;
  accentColor: string;
  reducedMotion: boolean;
}

/**
 * Detailed multi-part 3D CAD representation of the F1 Power Unit (1.6L V6 ICE,
 * Turbocharger, MGU-K, Energy Store), 8-Speed Carbon Gearbox Cassette, and
 * Kevlar Fuel System mounted inside the RB22 chassis.
 */
export function InternalPowertrain({
  activePart,
  accentColor,
  reducedMotion,
}: InternalPowertrainProps) {
  const puRef = useRef<THREE.Group>(null);
  const gbxRef = useRef<THREE.Group>(null);
  const fuelRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const speed = reducedMotion ? 1 : Math.min(1, delta * 5.5);
    if (puRef.current) {
      const targetY = activePart === "power-unit" ? 0.22 : 0;
      puRef.current.position.y = THREE.MathUtils.lerp(
        puRef.current.position.y,
        targetY,
        speed
      );
    }
    if (gbxRef.current) {
      const targetY = activePart === "gearbox" ? 0.2 : 0;
      const targetZ = activePart === "gearbox" ? -0.14 : 0;
      gbxRef.current.position.y = THREE.MathUtils.lerp(
        gbxRef.current.position.y,
        targetY,
        speed
      );
      gbxRef.current.position.z = THREE.MathUtils.lerp(
        gbxRef.current.position.z,
        targetZ,
        speed
      );
    }
    if (fuelRef.current) {
      const targetY = activePart === "fuel-system" ? 0.24 : 0;
      fuelRef.current.position.y = THREE.MathUtils.lerp(
        fuelRef.current.position.y,
        targetY,
        speed
      );
    }
  });

  const puActive = activePart === "power-unit";
  const gbxActive = activePart === "gearbox";
  const fuelActive = activePart === "fuel-system";

  return (
    <group name="rb22-internal-powertrain">
      {/* 1. POWER UNIT: 1.6L V6 Turbo Hybrid */}
      <group ref={puRef} name="detail-power-unit">
        {/* Crankcase / Engine Block */}
        <mesh position={[0, 0.34, -0.78]}>
          <boxGeometry args={[0.26, 0.2, 0.56]} />
          <meshStandardMaterial
            color="#94A3B8"
            metalness={0.88}
            roughness={0.24}
            emissive={puActive ? accentColor : "#000000"}
            emissiveIntensity={puActive ? 0.35 : 0}
          />
        </mesh>

        {/* Twin 90-degree V6 Cylinder Banks + Carbon Air Plenum */}
        {[-1, 1].map((side) => (
          <group key={`bank-${side}`}>
            <mesh
              position={[side * 0.13, 0.45, -0.78]}
              rotation={[0, 0, side * 0.52]}
            >
              <boxGeometry args={[0.14, 0.11, 0.52]} />
              <meshStandardMaterial
                color="#1E293B"
                metalness={0.7}
                roughness={0.28}
                emissive={puActive ? accentColor : "#000000"}
                emissiveIntensity={puActive ? 0.45 : 0}
              />
            </mesh>
            {/* 3 Inconel Exhaust Primary Runners per bank */}
            {[-0.14, 0, 0.14].map((zOff, idx) => (
              <mesh
                key={`hdr-${side}-${idx}`}
                position={[side * 0.2, 0.41, -0.78 + zOff]}
                rotation={[0.2, side * 0.15, side * 0.9]}
              >
                <cylinderGeometry args={[0.016, 0.016, 0.18, 10]} />
                <meshStandardMaterial
                  color="#D6B48C"
                  metalness={0.92}
                  roughness={0.2}
                />
              </mesh>
            ))}
          </group>
        ))}

        {/* Carbon Intake Plenum */}
        <mesh position={[0, 0.56, -0.74]}>
          <boxGeometry args={[0.19, 0.12, 0.48]} />
          <meshStandardMaterial
            color="#111318"
            roughness={0.25}
            metalness={0.5}
          />
        </mesh>

        {/* Rear Turbocharger Turbine + Compressor */}
        <mesh position={[0, 0.48, -1.1]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.08, 0.036, 12, 24]} />
          <meshStandardMaterial
            color="#CBD5E1"
            metalness={0.95}
            roughness={0.18}
            emissive={puActive ? "#FF6B00" : "#000000"}
            emissiveIntensity={puActive ? 0.6 : 0}
          />
        </mesh>
        <mesh position={[0, 0.48, -0.99]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.042, 0.042, 0.16, 16]} />
          <meshStandardMaterial color="#64748B" metalness={0.9} roughness={0.2} />
        </mesh>

        {/* MGU-K Kinetic Motor + Orange High-Voltage Busbars */}
        <mesh position={[0.19, 0.28, -0.76]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.068, 0.068, 0.24, 18]} />
          <meshStandardMaterial
            color="#D97736"
            metalness={0.85}
            roughness={0.22}
            emissive={puActive ? "#FF5500" : "#000000"}
            emissiveIntensity={puActive ? 0.75 : 0}
          />
        </mesh>
        <mesh position={[0.16, 0.24, -0.58]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.26, 8]} />
          <meshStandardMaterial color="#F97316" emissive="#EA580C" emissiveIntensity={0.5} />
        </mesh>

        {/* Lithium-Ion Energy Store Battery Pack */}
        <mesh position={[0, 0.18, -0.42]}>
          <boxGeometry args={[0.34, 0.09, 0.38]} />
          <meshStandardMaterial
            color="#0F172A"
            metalness={0.75}
            roughness={0.3}
            emissive={puActive ? "#0EA5E9" : "#0369A1"}
            emissiveIntensity={puActive ? 0.85 : 0.25}
          />
        </mesh>
      </group>

      {/* 2. GEARBOX: 8-Speed Seamless-Shift Carbon Cassette */}
      <group ref={gbxRef} name="detail-gearbox">
        {/* Main Structural Carbon Casing */}
        <mesh position={[0, 0.3, -1.46]}>
          <boxGeometry args={[0.25, 0.22, 0.52]} />
          <meshStandardMaterial
            color="#1E2028"
            metalness={0.65}
            roughness={0.28}
            emissive={gbxActive ? accentColor : "#000000"}
            emissiveIntensity={gbxActive ? 0.55 : 0}
          />
        </mesh>
        {/* Gold Heat-Shield Foil & Ribbed Diff Housing */}
        <mesh position={[0, 0.33, -1.48]}>
          <boxGeometry args={[0.27, 0.08, 0.36]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.9} roughness={0.25} />
        </mesh>
        {/* Rear Drive Half-Shafts */}
        <mesh position={[0, 0.29, -1.66]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.022, 0.022, 1.32, 12]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.92} roughness={0.2} />
        </mesh>
        {/* Rear Crash Structure + FIA Rain Light */}
        <mesh position={[0, 0.29, -1.94]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.1, 0.4, 14]} />
          <meshStandardMaterial
            color="#111216"
            roughness={0.38}
            emissive={gbxActive ? accentColor : "#000000"}
            emissiveIntensity={gbxActive ? 0.45 : 0}
          />
        </mesh>
        <mesh position={[0, 0.29, -2.15]}>
          <boxGeometry args={[0.045, 0.085, 0.02]} />
          <meshStandardMaterial
            color="#E10600"
            emissive="#E10600"
            emissiveIntensity={1.6}
          />
        </mesh>
      </group>

      {/* 3. FUEL SYSTEM: Kevlar Safety Bladder & 500-bar Rail */}
      <group ref={fuelRef} name="detail-fuel-system">
        <mesh position={[0, 0.38, -0.18]}>
          <boxGeometry args={[0.38, 0.25, 0.42]} />
          <meshStandardMaterial
            color="#C9A23F"
            roughness={0.42}
            metalness={0.35}
            emissive={fuelActive ? accentColor : "#000000"}
            emissiveIntensity={fuelActive ? 0.55 : 0}
          />
        </mesh>
        <mesh position={[0, 0.52, -0.2]}>
          <boxGeometry args={[0.14, 0.04, 0.24]} />
          <meshStandardMaterial color="#E10600" metalness={0.75} roughness={0.25} />
        </mesh>
        <mesh position={[0.1, 0.52, -0.34]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.014, 0.014, 0.22, 10]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.95} roughness={0.18} />
        </mesh>
      </group>
    </group>
  );
}
