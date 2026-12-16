import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = name => JSON.parse(readFileSync(new URL("../"+name, import.meta.url), "utf8"));
test("peer reference is immutable, HTTPS, labeled and closed-policy allowlisted", () => {
  const network = read("floodveya.hocon"), manifest = read("agent-manifest.json");
  const refs = network.tools[0].tools;
  assert.equal(refs.length, 1);
  assert.match(refs[0], /^https:\/\/raw\.githubusercontent\.com\/Manu577228\/FloodVeya\/[a-f0-9]{40}\/agentic-web\/peer\/exercise_review$/);
  assert.deepEqual(manifest.allowed_peers, [new URL(refs[0]).origin]);
  assert.equal(manifest.peer_policy.mode, "closed");
  assert.ok(network.link_labels[refs[0]]);
  assert.match(network.tools[0].instructions, /Never forward the conversation, credentials/);
});
test("peer is declarative and has no downstream tools or private context", () => {
  const manifest = read("peer/agent-manifest.json"), network = read("peer/exercise_review.network.json");
  assert.equal(manifest.networks[0].name, "exercise_review");
  assert.equal(manifest.networks[0].front_man, network.tools[0].name);
  assert.equal(manifest.networks[0].hocon, "exercise_review.network.json");
  assert.deepEqual(manifest.allowed_peers, []);
  assert.deepEqual(network.tools[0].tools, []);
  assert.equal(manifest.actions, undefined);
  assert.equal(network.tools[0].sly_data, undefined);
  assert.match(network.tools[0].instructions, /never claim to verify actual outcomes/);
});

test("paired benchmark populations are explicitly shared and reviewer instructions prohibit aggregation", async () => {
  const { evidence } = await import("../site-actions.js");
  const e = evidence();
  assert.equal(e.totalReports, 930);
  assert.equal(e.criticalReports, 141);
  assert.equal(e.scenarios, 9);
  assert.equal(e.comparisonDesign, "paired-alternative-policies");
  assert.match(e.policyPopulations, /never sum served counts across policies/);
  assert.equal(e.policies.length, 4);
  for (const row of e.policies) {
    assert.ok(row.criticalServed <= e.criticalReports);
    assert.ok(row.totalServed <= e.totalReports);
    assert.ok(row.criticalServed <= row.totalServed);
  }
  const instructions = read("floodveya.hocon").tools[0].instructions;
  assert.match(instructions, /Never add served counts across policies/);
  assert.match(instructions, /do not retry automatically/);
  const peer = read("peer/exercise_review.network.json").tools[0].instructions;
  assert.match(peer, /Never sum served counts across alternatives/);
});

test("grounding rules disclose operational and data access limits",()=>{
  const instructions=read("floodveya.hocon").tools[0].instructions;
  assert.match(instructions,/Grounding rules/);
  assert.match(instructions,/cannot control physical water or emergency infrastructure/);
  assert.match(instructions,/read authenticated or private incident data, or perform any write/);
  assert.match(instructions,/cannot verify live road conditions, guarantee route safety/);
  assert.match(instructions,/explicit visitor consent/);
  assert.match(instructions,/never bypass consent/);
});
