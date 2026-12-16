import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { AgentNetwork, parseExternalAgent } from "../dist/runtime/kernel.js";
import { buildToolTable, dispatchToolCall, safeName } from "../dist/runtime/runner.js";

// Exercise the exact upstream runner shipped by the build, with controlled
// consent and a fake peer transport. No LLM key, real peer call or browser UI.
const config = JSON.parse(readFileSync(new URL("../dist/floodveya.network.json", import.meta.url), "utf8"));
const previousConfig = JSON.parse(readFileSync(new URL("../dist/hydrogrid.network.json", import.meta.url), "utf8"));
const previousFront = previousConfig.tools.find(t => t.name === "hydrogrid_assistant");
if (!previousFront) throw new Error("Compatibility network must retain its published front agent");
previousFront.name = "floodveya_assistant";
if (JSON.stringify(previousConfig) !== JSON.stringify(config)) throw new Error("Compatibility network must match canonical behavior");
const origin = "https://floodveya-agentic-desk.vercel.app";
const peer = config.tools[0].tools[0];
const summary = "Public paired simulation: 930 total, 141 critical; four alternative policies.";
function setup(decision) {
  const events = [], notes = [], requests = [];
  const network = new AgentNetwork(config, "floodveya");
  const context = {
    network, baseOrigin: origin, displayOrigin: origin,
    frontMan: "floodveya_assistant", isTop: true, mock: true,
    slyData: { private_location: "synthetic sentinel", backend_token: "fake sentinel" },
    trace: { note: (kind, data) => notes.push({kind, ...data}) },
    requestConsent: async info => {
      events.push("consent");
      assert.equal(info.peerOrigin, new URL(peer).host);
      assert.equal(info.requestText, summary);
      return decision;
    },
    resolveRemote: async url => {
      events.push("resolve");
      assert.equal(url, peer);
      return { invoke: async request => {
        events.push("invoke"); requests.push(request);
        return { text: "Controlled advisory response" };
      }};
    }
  };
  return {context, events, notes, requests};
}
async function discover(context) {
  const spec = context.network.getAgentSpec(context.frontMan);
  const {toolByName} = await buildToolTable(context, spec, [], "test");
  const name = safeName(parseExternalAgent(peer, origin).agentName);
  assert.ok(spec.instructions.includes(name), "Concierge must name the actual peer tool");
  const entry = toolByName.get(name);
  assert.equal(entry?.kind, "remote");
  assert.equal(entry.url, peer);
  return entry;
}
test("actual pinned runtime discovery does not resolve a peer before consent", async () => {
  const {context, events} = setup("decline");
  await discover(context);
  assert.deepEqual(events, []);
});
test("actual pinned runtime decline does not resolve or invoke the peer", async () => {
  const {context, events, notes, requests} = setup("decline");
  const entry = await discover(context);
  const response = await dispatchToolCall(context, entry, {request: summary}, "test", []);
  assert.match(response, /declined to contact/);
  assert.deepEqual(events, ["consent"]);
  assert.deepEqual(requests, []);
  assert.ok(notes.some(n => n.kind === "consent" && n.decision === "declined"));
});
test("actual pinned runtime approval precedes resolution and private context is omitted", async () => {
  const {context, events, requests} = setup("allow");
  const entry = await discover(context);
  const response = await dispatchToolCall(context, entry, {request: summary}, "test", []);
  assert.deepEqual(events, ["consent", "resolve", "invoke"]);
  assert.equal(response.text, "Controlled advisory response");
  assert.equal(requests[0].user_message.text, summary);
  assert.deepEqual(requests[0].sly_data, {});
  assert.equal(requests[0].chat_filter.chat_filter_type, "MINIMAL");
});
