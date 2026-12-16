#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
curl --fail --location --retry 3 "https://codeload.github.com/cognizant-ai-labs/agentic-web/tar.gz/349b090563e414c23acffd620d690e30dfa60952" -o "$work/upstream.tar.gz"
tar -xzf "$work/upstream.tar.gz" -C "$work"
skill="$work/agentic-web-349b090563e414c23acffd620d690e30dfa60952/skills/agentify-website"
rm -rf dist
mkdir -p dist/bridge
cp index.html desk.css site.js site-actions.js agent-manifest.json floodveya.hocon dist/
node scripts/configure-demo.mjs
cp bridge/bridge-actions.js dist/bridge/
cp -R aria dist/aria
cp -R "$skill/runtime" dist/runtime
node scripts/patch-runtime.mjs
cp "$skill/templates/assistant.css" dist/assistant.css
cp "$work/agentic-web-349b090563e414c23acffd620d690e30dfa60952/LICENSE" dist/UPSTREAM-LICENSE
node "$skill/scripts/build_network.mjs" dist/floodveya.hocon --manifest dist/agent-manifest.json
node "$skill/scripts/build_network.mjs" dist/floodveya.hocon --manifest dist/agent-manifest.json --check
# Keep the previously published portable network callable by its original front agent.
node scripts/write-legacy-network.mjs
# Verify cross-origin public artifacts and CORS with the pinned official checker.
peer=$(node -p 'JSON.parse(require("node:fs").readFileSync("floodveya.hocon","utf8")).tools[0].tools[0]')
node "$skill/scripts/check_partner.mjs" "$peer" --origin https://floodveya-agentic-desk.vercel.app
