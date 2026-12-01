"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import {
  applyTeamLiveryToRB22,
  createCarInstanceForTeam,
  getTeamModelPath,
  spinRB22Wheels,
  updateRB22AnatomyVisuals,
} from "@/lib/rb22Loader";
import { InternalPowertrain } from "@/components/three/InternalPowertrain";
import type { CarPartId, TeamSpec } from "@/types/f1";

interface F1CarModelProps {
  /** Active constructor livery */
  team: TeamSpec;
  /** Part currently highlighted & lifted in Anatomy scroll (null in Hero) */
  activePart?: CarPartId | null;
  /** Makes outer bodywork translucent to reveal internal PU, Gearbox & Fuel Cell */
  xrayShell?: boolean;
  /** Spins the 4 wheel assemblies around their hub axles */
  spinWheels?: boolean;
  reducedMotion?: boolean;
}

/**
 * Real 3D Formula 1 car renderer: loads each team's native .glb when configured in
 * src/data/team-models.json (or falls back to rb22.glb with constructor livery),
 * supporting per-part lifting, ghosted transparency, and internal PU/Gearbox cutaway.
 */
export function F1CarModel({
  team,
  activePart = null,
  xrayShell = false,
  spinWheels = false,
  reducedMotion = false,
}: F1CarModelProps) {
  const mountRef = useRef<THREE.Group>(null);
  const carRootRef = useRef<THREE.Group | null>(null);
  const loadedModelPathRef = useRef<string | null>(null);
  const teamRef = useRef(team);
  const activePartRef = useRef(activePart);
  const xrayRef = useRef(xrayShell);
  const settleFramesRef = useRef(0);

  const modelPath = getTeamModelPath(team.id);

  useEffect(() => {
    teamRef.current = team;
    if (carRootRef.current && loadedModelPathRef.current === modelPath) {
      applyTeamLiveryToRB22(carRootRef.current, team);
      settleFramesRef.current = reducedMotion ? 1 : 28;
    }
  }, [team, modelPath, reducedMotion]);

  useEffect(() => {
    activePartRef.current = activePart;
    xrayRef.current = xrayShell;
    settleFramesRef.current = reducedMotion ? 1 : 28;
  }, [activePart, xrayShell, reducedMotion]);

  useEffect(() => {
    let mounted = true;
    const mount = mountRef.current;

    createCarInstanceForTeam(teamRef.current.id).then((built) => {
      if (!mounted || !mount) return;
      if (carRootRef.current) {
        mount.remove(carRootRef.current);
      }
      carRootRef.current = built.group;
      loadedModelPathRef.current = built.modelPath;
      applyTeamLiveryToRB22(built.group, teamRef.current);
      updateRB22AnatomyVisuals(
        built.group,
        activePartRef.current,
        teamRef.current.accentColor,
        xrayRef.current,
        1
      );
      settleFramesRef.current = 0;
      mount.add(built.group);
    });

    return () => {
      mounted = false;
      if (mount && carRootRef.current) {
        mount.remove(carRootRef.current);
      }
      carRootRef.current = null;
      loadedModelPathRef.current = null;
    };
  }, [modelPath]);

  useFrame((_, delta) => {
    if (!carRootRef.current) return;
    if (spinWheels) {
      spinRB22Wheels(carRootRef.current, delta);
    }
    if (
      settleFramesRef.current > 0 &&
      (activePartRef.current !== null || xrayRef.current)
    ) {
      const alpha = reducedMotion ? 1 : Math.min(1, delta * 7.5);
      updateRB22AnatomyVisuals(
        carRootRef.current,
        activePartRef.current,
        teamRef.current.accentColor,
        xrayRef.current,
        alpha
      );
      settleFramesRef.current -= 1;
    }
  });

  const showInternals =
    xrayShell ||
    activePart === "power-unit" ||
    activePart === "gearbox" ||
    activePart === "fuel-system";

  return (
    <group name="rb22-stage-group" position={[0, 0.032, 0]}>
      <group ref={mountRef} />
      {showInternals && (
        <InternalPowertrain
          activePart={activePart}
          accentColor={team.accentColor}
          reducedMotion={reducedMotion}
        />
      )}
    </group>
  );
}
