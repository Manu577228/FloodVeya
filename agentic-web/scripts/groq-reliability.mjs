// HydroGrid-only policy for the direct Groq GPT-OSS transport.
// Does not touch publisher-funded routes, other providers or API key storage.
export const FALLBACK_KEY = "hydrogrid-groq-fallback";
export const HISTORY_CHARS = 6000;
const PRIMARY = "openai/gpt-oss-120b", FALLBACK = "openai/gpt-oss-20b";
export function isGroq(baseUrl, model) {
  try { const u = new URL(baseUrl); return u.origin === "https://api.groq.com" && u.pathname.replace(/\/$/, "") === "/openai/v1" && [PRIMARY,FALLBACK].includes(model); }
  catch { return false; }
}
// Retain only complete recent conversation turns; never truncate current tool messages.
export function recentHistory(history, maxChars = HISTORY_CHARS) {
  let end = history.length, start = end, used = 0;
  while (end > 0) {
    if (history[end-1]?.role !== "assistant") break;
    let first = end-1;
    while (first > 0 && history[first-1]?.role === "user") first--;
    if (first === end-1) break;
    const size = history.slice(first,end).reduce((n,m)=>n+String(m.content??"").length,0);
    if (used+size > maxChars) break;
    used+=size; start=first; end=first;
  }
  return history.slice(start);
}
export function fallbackEnabled() {
  try { return globalThis.localStorage?.getItem(FALLBACK_KEY) === "1"; } catch { return false; }
}
export function sleep(ms,signal) {
  signal?.throwIfAborted();
  return new Promise((resolve,reject)=>{
    const stop=()=>{clearTimeout(timer);signal?.removeEventListener("abort",stop);reject(signal.reason??new DOMException("Aborted","AbortError"));};
    const timer=setTimeout(()=>{signal?.removeEventListener("abort",stop);resolve();},ms);
    signal?.addEventListener("abort",stop,{once:true});
  });
}
export async function groqFetch(url,init,body,{fetcher=fetch,wait=sleep,allowFallback=fallbackEnabled(),onRecovery=()=>{}}={}) {
  const tuned={...body,reasoning_effort:"low",max_completion_tokens:1600,parallel_tool_calls:false};
  const send=model=>fetcher(url,{...init,body:JSON.stringify({...tuned,model})});
  let response=await send(tuned.model);
  if(response.status!==429)return response;
  // Read a clone so the upstream error handler keeps the original response intact.
  const detail=await response.clone().text().catch(()=>"");
  const daily=/per day|\bTPD\b|\bRPD\b|daily|quota exhausted/i.test(detail);
  if(daily)return response;
  const shortTerm=/per minute|\bTPM\b|\bRPM\b/i.test(detail);
  const retryAfter=response.headers.get("retry-after");
  const delay=retryAfter!==null&&retryAfter.trim()!==""?Number(retryAfter):NaN;
  if(Number.isFinite(delay)&&delay>=0&&delay<=5) {
    onRecovery({kind:"retry",model:tuned.model,delaySeconds:delay});
    await wait(Math.max(250,Math.ceil(delay*1000)),init.signal);
    init.signal?.throwIfAborted();
    return send(tuned.model);
  }
  if(shortTerm&&allowFallback&&tuned.model===PRIMARY) {
    init.signal?.throwIfAborted();
    onRecovery({kind:"fallback",model:FALLBACK});
    return send(FALLBACK);
  }
  return response;
}
