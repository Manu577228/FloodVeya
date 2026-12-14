import test from "node:test";
import assert from "node:assert/strict";
import {isGroq,recentHistory,groqFetch} from "../scripts/groq-reliability.mjs";
const url="https://api.groq.com/openai/v1/chat/completions", primary="openai/gpt-oss-120b", fallback="openai/gpt-oss-20b";
const body={model:primary,messages:[{role:"user",content:"check"}],tools:[{type:"function",function:{name:"test"}}],stream:true};
const init={method:"POST",headers:{Authorization:"Bearer fake-test-key"}};
const limited=(detail="tokens per minute (TPM)",delay)=>new Response(detail,{status:429,headers:delay===undefined?{}:{"retry-after":String(delay)}});
const ok=()=>new Response("ok");
function setup(responses,options={}){
  const calls=[],events=[],delays=[];
  const opts={fetcher:async(u,i)=>{calls.push({u,i,body:JSON.parse(i.body)});return responses.shift();},wait:async ms=>{delays.push(ms);},allowFallback:false,onRecovery:e=>events.push(e),...options};
  return {calls,events,delays,opts};
}
test("strict provider/model scope and complete bounded history",()=>{
  assert.ok(isGroq("https://api.groq.com/openai/v1",primary));
  assert.ok(isGroq("https://api.groq.com/openai/v1/",fallback));
  assert.ok(!isGroq("https://api.groq.com.evil.test/openai/v1",primary));
  assert.ok(!isGroq("https://api.groq.com/openai/v1","qwen/qwen3.8-27b"));
  const a=[{role:"user",content:"old".repeat(30)},{role:"assistant",content:"old answer"},{role:"user",content:"new"},{role:"assistant",content:"new answer"}];
  assert.deepEqual(recentHistory(a,30),a.slice(2));assert.deepEqual(recentHistory(a,1),[]);assert.deepEqual(recentHistory(a,1000),a);
});
test("one bounded retry on explicit short delay; no replay of tools or changed messages",async()=>{
  const x=setup([limited(undefined,2),ok()]);
  assert.equal((await groqFetch(url,init,body,x.opts)).status,200);
  assert.deepEqual(x.delays,[2000]);assert.equal(x.calls.length,2);assert.deepEqual(x.calls[0].body,x.calls[1].body);
  assert.equal(x.calls[0].body.reasoning_effort,"low");assert.equal(x.calls[0].body.max_completion_tokens,1600);
  assert.equal(x.calls[0].body.parallel_tool_calls,false);assert.deepEqual(x.calls[0].body.messages,body.messages);assert.deepEqual(x.calls[0].body.tools,body.tools);
});
test("fallback is opt-in, same endpoint and key, at most one additional request",async()=>{
  const x=setup([limited(undefined,60),limited()],{allowFallback:true});
  assert.equal((await groqFetch(url,init,body,x.opts)).status,429);
  assert.deepEqual(x.calls.map(c=>c.body.model),[primary,fallback]);assert.equal(x.calls[1].u,url);assert.equal(x.calls[1].i.headers.Authorization,init.headers.Authorization);
  assert.equal(x.events[0].kind,"fallback");
});
test("no fallback by default, no retry for daily limits, non-429, or missing retry header without opt-in",async()=>{
  for(const res of [limited(undefined,60),limited("requests per day",1),new Response("bad",{status:401}),limited()]){
    const x=setup([res]);assert.equal(await groqFetch(url,init,body,x.opts),res);assert.equal(x.calls.length,1);
  }
  const x=setup([limited("tokens per day",1)],{allowFallback:true});await groqFetch(url,init,body,x.opts);assert.equal(x.calls.length,1);
});
test("cancel during retry prevents another request",async()=>{
  const ac=new AbortController();const x=setup([limited(undefined,2)],{wait:async()=>ac.abort()});
  await assert.rejects(groqFetch(url,{...init,signal:ac.signal},body,x.opts),{name:"AbortError"});assert.equal(x.calls.length,1);
});
