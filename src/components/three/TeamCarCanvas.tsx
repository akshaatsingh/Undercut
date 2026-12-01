"use client";

import { useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { F1CarModel } from "@/components/three/F1CarModel";
import { useViewportActive } from "@/hooks/useViewportActive";
import { LazyCanvasShell } from "@/components/three/LazyCanvasShell";
import type { TeamSpec } from "@/types/f1";

interface TeamCarCanvasProps {
  team: TeamSpec;
  heightClassName?: string;
}

/**
 * Interactive real 3D F1 car viewer (powered by RB22 .glb repainted per team)
 * used on the Constructors showcase, Team Dossier sidebar, and /teams/[id] pages.
 */
export function TeamCarCanvas({
  team,
  heightClassName = "h-[260px] sm:h-[320px]",
}: TeamCarCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isActive = useViewportActive(containerRef);

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden rounded-3xl border border-white/10 bg-[#07070a] ${heightClassName}`}
    >
      <LazyCanvasShell fallbackLabel="3D Team Car preview requires WebGL.">
        <Canvas
          frameloop={isActive ? "always" : "never"}
          dpr={[1, 1.5]}
          camera={{ position: [3.35, 1.35, 3.85], fov: 36, near: 0.1, far: 40 }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
          className="h-full w-full"
        >
          <color attach="background" args={["#07070a"]} />
          <ambientLight intensity={0.65} />
          <directionalLight position={[4, 6, 4]} intensity={2.4} color="#ffffff" />
          <spotLight
            position={[-4, 4, -3]}
            intensity={3.6}
            angle={0.55}
            penumbra={0.85}
            color={team.accentColor}
          />
          <Environment resolution={128}>
            <Lightformer
              form="rect"
              intensity={3}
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
          </Environment>

          <group position={[0, -0.18, 0]}>
            <F1CarModel team={team} spinWheels={false} />
          </group>

          <ContactShadows
            frames={1}
            position={[0, -0.19, 0]}
            opacity={0.7}
            scale={9}
            blur={2.0}
            far={3}
          />

          <OrbitControls
            enablePan={false}
            enableZoom={false}
            autoRotate
            autoRotateSpeed={0.9}
            minPolarAngle={Math.PI / 4}
            maxPolarAngle={Math.PI / 2.05}
          />
        </Canvas>
      </LazyCanvasShell>

      <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded-full border border-white/10 bg-black/70 px-3 py-1 backdrop-blur-md">
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: team.accentColor }}
        />
        <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-200">
          {team.name} · Real 3D Chassis · Drag to Orbit
        </span>
      </div>
    </div>
  );
}
