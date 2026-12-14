// Apply a small, fail-closed integration patch to the pinned official runtime.
import { readFileSync,writeFileSync,copyFileSync } from "node:fs";
const root=new URL("../dist/runtime/",import.meta.url);
function patch(file,edits){
  const path=new URL(file,root);let source=readFileSync(path,"utf8");
  for(const [before,after] of edits){
    if(source.split(before).length!==2)throw new Error("Unexpected upstream runtime: "+file+" / "+before.slice(0,90));
    source=source.replace(before,()=>after);
  }
  writeFileSync(path,source);
}
copyFileSync(new URL("./groq-reliability.mjs",import.meta.url),new URL("hydrogrid-reliability.mjs",root));
patch("llm.js",[
  ['import { ProviderHttpError } from "./provider-http-error.js";','import { ProviderHttpError } from "./provider-http-error.js";\nimport { isGroq, groqFetch } from "./hydrogrid-reliability.mjs";'],
  ['const resp = await fetch(`${this.baseUrl}/chat/completions`, {\n        method: "POST",\n        headers,\n        body: JSON.stringify(body),\n        signal,\n      });', 'const endpoint = `${this.baseUrl}/chat/completions`;\n      const init = { method: "POST", headers, body: JSON.stringify(body), signal };\n      const resp = !this.publisherFunded && isGroq(this.baseUrl, model)\n        ? await groqFetch(endpoint, init, body, {onRecovery: event => this.trace?.update(span, {groqRecovery: event})})\n        : await fetch(endpoint, init);'],
  ['throw httpError;', 'if (resp.status === 429 && !this.publisherFunded && isGroq(this.baseUrl, model)) {\n          httpError.message = "Groq rate limit reached. Keep your existing key. Try a new chat after the quota resets, or choose another allowed model in AI settings. Earlier tool actions are not automatically repeated.";\n        }\n        throw httpError;']
]);
patch("runner.js",[
  ['export async function runAgentManual(ctx, agentName, userText, parentSpan, chain) {','import { isGroq, recentHistory } from "./hydrogrid-reliability.mjs";\n\nexport async function runAgentManual(ctx, agentName, userText, parentSpan, chain) {'],
  ['if (isTopFrontMan && ctx.history?.length) messages.push(...ctx.history);','if (isTopFrontMan && ctx.history?.length) {\n      const history = isGroq(ctx.routerBaseUrl, agentModel(ctx,spec)) && !llm.publisherFunded ? recentHistory(ctx.history) : ctx.history;\n      messages.push(...history);\n      if (history.length < ctx.history.length) trace.note("context_trim", {parent:agentSpan, removed:ctx.history.length-history.length});\n    }']
]);
