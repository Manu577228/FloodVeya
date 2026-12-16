import test from "node:test";
import assert from "node:assert/strict";
import { configureManifest, demoConfig, LIMITS, MODEL } from "../demo-config.mjs";
import { validatedBody, reserve } from "../api/demo/chat/completions.js";
const env = { VERCEL_ENV: "production", FLOODVEYA_DEMO_ENABLED: "1", FLOODVEYA_DEMO_BUDGET_CONFIRMED: "1", FLOODVEYA_DEMO_API_KEY: "test-secret", FLOODVEYA_DEMO_REDIS_URL: "https://quota.example.com", FLOODVEYA_DEMO_REDIS_TOKEN: "test-quota-token" };
test("manifest fails closed without all secrets and explicit budget confirmation", () => {
  for (const key of Object.keys(env)) assert.equal(demoConfig({...env, [key]: ""}), null);
  const manifest = {llm_router:{base_url:"https://api.otari.ai/api/v1",mock:false}};
  const output = configureManifest(manifest, env);
  assert.equal(output.llm_router.publisher_funded, true);
  assert.equal(output.llm_router.base_url, "https://floodveya-agentic-desk.vercel.app/api/demo");
  assert.notEqual(output.llm_router.base_url, output.llm_router.byok_router);
  assert.doesNotMatch(JSON.stringify(output), /test-secret|test-quota-token|quota.example/);
});
test("only approved model, streamed requests and bounded payload; client token limit ignored", () => {
  const body = {model:MODEL, messages:[{role:"user",content:"hello"}], stream:true, max_tokens:99999, api_key:"client-secret"};
  const out = validatedBody(body);
  assert.equal(out.max_tokens,LIMITS.maxTokens);
  assert.equal(out.api_key,undefined);
  assert.throws(()=>validatedBody({...body,model:"other"}));
  assert.throws(()=>validatedBody({...body,stream:false}));
  assert.throws(()=>validatedBody({...body,messages:[{role:"user",content:"x".repeat(LIMITS.bytes)}]}));
});
test("atomic quota request includes per-IP, global-day and lifetime counters; no raw IP", async () => {
  let request;
  const mock = async (url, options) => { request = JSON.parse(options.body); return {ok:true,json:async()=>({result:1})}; };
  assert.equal(await reserve(demoConfig(env),"192.0.2.1",mock,new Date("2026-12-14T10:00:00Z")), true);
  assert.equal(request[0],"EVAL"); assert.equal(request[2],3);
  assert.match(request[3], /2026-12-14:ip:[a-f0-9]{64}$/);
  assert.equal(request[5],"hydrogrid:sponsored:v1:lifetime");
  assert.deepEqual(request.slice(6),[LIMITS.perIpDay,LIMITS.globalDay,LIMITS.lifetime]);
  assert.equal(await reserve(demoConfig(env),"192.0.2.1",async()=>({ok:true,json:async()=>({result:0})})),false);
  await assert.rejects(reserve(demoConfig(env),"192.0.2.1",async()=>({ok:false})));
});

test("legacy deployment variables remain accepted; canonical opt-out remains fail-closed", () => {
  const legacy = Object.fromEntries(Object.entries(env).map(([key,value]) => [key.replace(/^FLOODVEYA_/, "HYDROGRID_"),value]));
  assert.deepEqual(demoConfig(legacy), demoConfig(env));
  assert.equal(demoConfig({...legacy, FLOODVEYA_DEMO_ENABLED: ""}), null);
});
