#!/usr/bin/env node
/**
 * Downloads downloadable CC-BY 3D car models (.glb) for every constructor from the
 * official Sketchfab Data API v3 and registers them in src/data/team-models.json.
 *
 * Usage:
 *   Windows PowerShell:
 *     $env:SKETCHFAB_TOKEN="YOUR_SKETCHFAB_API_TOKEN"
 *     node scripts/download-team-models.mjs
 */

import fs from "node:fs";
import path from "node:path";

const TOKEN = process.env.SKETCHFAB_TOKEN?.trim();
if (!TOKEN) {
  console.error(
    "Missing SKETCHFAB_TOKEN environment variable.\n" +
      "Get your free personal API token from https://sketchfab.com/settings/password\n" +
      "Then run:\n" +
      '  $env:SKETCHFAB_TOKEN="your_token"; node scripts/download-team-models.mjs'
  );
  process.exit(1);
}

const TEAM_SKETCHFAB_MODELS = [
  {
    teamId: "ferrari",
    uid: "e5ca6cecdc42449283f4bed27360f2a7",
    label: "2026 Ferrari SF-26 (Tyler_Dave)",
  },
  {
    teamId: "mclaren",
    uid: "96214ad5624f42a0861f77008f8d29e7",
    label: "2026 McLaren MCL40 (Tyler_Dave)",
  },
  {
    teamId: "mercedes",
    uid: "b806f1e70aa343219e7158169549b97b",
    label: "2026 Mercedes W17 (Tyler_Dave)",
  },
  {
    teamId: "aston-martin",
    uid: "a50d1c7bc086455c9412470d93fc3fc7",
    label: "2026 Aston Martin AMR26 (Tyler_Dave)",
  },
  {
    teamId: "williams",
    uid: "4efa51e6d64a4192a83418f1b715c671",
    label: "2026 Williams FW48 (Tyler_Dave)",
  },
  {
    teamId: "haas",
    uid: "1f41e03886724bc6acd16c92402989bc",
    label: "2026 Haas VF-26 (Tyler_Dave)",
  },
  {
    teamId: "sauber-audi",
    uid: "32bf228264b047669b100b0f1b8769ac",
    label: "2026 Audi R26 (Tyler_Dave)",
  },
  {
    teamId: "alpine",
    uid: "5f029644bc2d4eaebbec88712ea46dfa",
    label: "2025 Alpine A525 (abuhossain844)",
  },
  {
    teamId: "racing-bulls",
    uid: "39cedcf2f8d845c09f2a72d0a873622f",
    label: "2025 Racing Bulls F1 Car (abuhossain844)",
  },
];

const rootDir = process.cwd();
const modelsDir = path.join(rootDir, "public", "models");
const manifestPath = path.join(rootDir, "src", "data", "team-models.json");

fs.mkdirSync(modelsDir, { recursive: true });
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

for (const item of TEAM_SKETCHFAB_MODELS) {
  const outFile = path.join(modelsDir, `${item.teamId}.glb`);
  if (fs.existsSync(outFile) && !process.argv.includes("--overwrite")) {
    console.log(`Skipping ${item.teamId} (already exists at public/models/${item.teamId}.glb)`);
    manifest[item.teamId] = `/models/${item.teamId}.glb`;
    continue;
  }

  console.log(`Fetching download link for ${item.label}...`);
  const metaRes = await fetch(
    `https://api.sketchfab.com/v3/models/${item.uid}/download`,
    {
      headers: { Authorization: `Token ${TOKEN}` },
    }
  );

  if (!metaRes.ok) {
    const errText = await metaRes.text();
    console.error(`Failed ${item.teamId} (${metaRes.status}): ${errText}`);
    continue;
  }

  const meta = await metaRes.json();
  const glbUrl = meta?.glb?.url;
  if (!glbUrl) {
    console.error(`No GLB URL available for ${item.teamId}`);
    continue;
  }

  const binRes = await fetch(glbUrl);
  if (!binRes.ok) {
    console.error(`Failed binary download for ${item.teamId}: ${binRes.status}`);
    continue;
  }

  const arrayBuffer = await binRes.arrayBuffer();
  fs.writeFileSync(outFile, Buffer.from(arrayBuffer));
  manifest[item.teamId] = `/models/${item.teamId}.glb`;
  console.log(
    `Saved public/models/${item.teamId}.glb (${(arrayBuffer.byteLength / 1024 / 1024).toFixed(2)} MB)`
  );
}

fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log("Updated src/data/team-models.json cleanly.");
