import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { findTopic } from "../aria/knowledge.mjs";
const read = path => readFileSync(new URL(path, import.meta.url), "utf8");

test("public surfaces use the FloodVeya identity while the existing network stays compatible", () => {
  assert.match(read("../index.html"), /<title>FloodVeya — Agentic Command Center<\/title>/);
  assert.match(read("../index.html"), />floodveya<span/);
  assert.match(read("../aria/index.html"), /<title>ARIA \| FloodVeya Intelligence Ambassador<\/title>/);
  const manifest = JSON.parse(read("../agent-manifest.json"));
  assert.equal(manifest.brand, "FloodVeya | Open Agentic Desk");
  assert.equal(manifest.networks[0].name, "hydrogrid");
  assert.match(findTopic("dispatch a real rescue").answer, /FloodVeya is a synthetic practice prototype/);
});
