import { readFileSync, writeFileSync } from "node:fs";
import { configureManifest } from "../demo-config.mjs";
const path = new URL("../dist/agent-manifest.json", import.meta.url);
const manifest = configureManifest(JSON.parse(readFileSync(path, "utf8")));
writeFileSync(path, JSON.stringify(manifest, null, 2) + "\n");
console.log(manifest.llm_router.publisher_funded ? "Sponsored demo configured (no secret in manifest)." : "Sponsored demo disabled; BYOK retained.");
