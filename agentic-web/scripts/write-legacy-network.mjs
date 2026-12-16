import { readFileSync, writeFileSync } from "node:fs";
const canonical = new URL("../dist/floodveya.network.json", import.meta.url);
const config = JSON.parse(readFileSync(canonical, "utf8"));
const front = config.tools.find(tool => tool.name === "floodveya_assistant");
if (!front) throw new Error("Canonical FloodVeya agent is missing");
front.name = "hydrogrid_assistant";
// Compatibility only. The manifest and primary URL use FloodVeya.
writeFileSync(new URL("../dist/hydrogrid.network.json", import.meta.url), JSON.stringify(config, null, 2) + "\n");
