import test from "node:test";
import assert from "node:assert/strict";
import {LlmClient} from "../dist/runtime/llm.js";
const stream=()=>new Response('data: {"model":"openai/gpt-oss-120b","choices":[{"delta":{"content":"ok"},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n');
test("built official client uses Groq policy but leaves other routers unchanged",async()=>{
 const original=globalThis.fetch;const bodies=[];
 globalThis.fetch=async(url,init)=>{bodies.push(JSON.parse(init.body));return stream();};
 try {
  const options={model:"openai/gpt-oss-120b",messages:[{role:"user",content:"hello"}]};
  const client=new LlmClient({baseUrl:"https://api.groq.com/openai/v1",apiKey:"fake"});
  assert.equal((await client.chat(options)).content,"ok");
  await new LlmClient({baseUrl:"https://example.com/v1",apiKey:"fake"}).chat(options);
  assert.equal(bodies[0].reasoning_effort,"low");assert.equal(bodies[0].max_completion_tokens,1600);assert.equal(bodies[1].reasoning_effort,undefined);
 }finally{globalThis.fetch=original;}
});
