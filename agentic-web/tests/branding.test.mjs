import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { findTopic } from "../aria/knowledge.mjs";
const read = path => readFileSync(new URL(path, import.meta.url), "utf8");

test("public surfaces use the FloodVeya identity with a canonical network and canonical aliases", () => {
  assert.match(read("../index.html"), /<title>FloodVeya — Agentic Command Center<\/title>/);
  assert.match(read("../index.html"), />floodveya<span/);
  assert.match(read("../aria/index.html"), /<title>ARIA \| FloodVeya Intelligence Ambassador<\/title>/);
  const manifest = JSON.parse(read("../agent-manifest.json"));
  assert.equal(manifest.brand, "FloodVeya | Open Agentic Desk");
  assert.equal(manifest.networks[0].name, "floodveya");
  assert.equal(manifest.networks[0].hocon, "./floodveya.network.json");
  assert.equal(manifest.networks[0].front_man, "floodveya_assistant");
  assert.deepEqual(manifest.linking.exports[0].aliases, ["floodveya", "floodveya_assistant"]);
  assert.equal(JSON.parse(read("../floodveya.hocon")).tools[0].name, "floodveya_assistant");
  assert.match(findTopic("dispatch a real rescue").answer, /FloodVeya is a synthetic practice prototype/);
});
