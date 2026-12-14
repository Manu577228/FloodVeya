import { exerciseGraph,evidence } from "./site-actions.js";
const themeToggle=document.querySelector("#theme-toggle");
if(themeToggle){
  const key="hydrogrid-desk-theme";
  function applyTheme(theme){
    const dark=theme==="dark";
    document.documentElement.dataset.theme=dark?"dark":"light";
    themeToggle.setAttribute("aria-pressed",String(dark));
    themeToggle.textContent=dark?"☀ Light mode":"☾ Dark mode";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content",dark?"#09090b":"#ffffff");
  }
  let saved="light";
  try{saved=localStorage.getItem(key)||"light";}catch{}
  applyTheme(saved);
  themeToggle.hidden=false;
  themeToggle.addEventListener("click",()=>{
    const next=document.documentElement.dataset.theme==="dark"?"light":"dark";
    applyTheme(next);
    try{localStorage.setItem(key,next);}catch{}
  });
}
const result=document.querySelector("#result");
for(const [id,read] of [["graph",exerciseGraph],["evidence",evidence]])document.querySelector("#"+id).addEventListener("click",async()=>{result.textContent="Reading…";try{result.textContent=JSON.stringify(await read(),null,2);}catch(e){result.textContent="Unavailable: "+e.message;}});
try{const {boot}=await import("./runtime/index.js");const siteBase=new URL("./",import.meta.url).href;await boot("#agent-app",{originUrl:siteBase,sandboxWorkerUrl:new URL("runtime/sandbox-worker.js",siteBase).href});const manifest=await fetch(new URL("agent-manifest.json",siteBase)).then(r=>{if(!r.ok)throw Error("manifest unavailable");return r.json();});document.querySelector("#assistant-status").textContent=manifest.llm_router?.publisher_funded?"Free demo · no API key needed (limited allowance). BYOK is available in settings.":"Assistant loaded. Configure your model provider in settings.";const examples=document.querySelector("#example-prompts");const input=document.querySelector("#agent-app #ns-input");if(examples&&input){examples.hidden=false;examples.addEventListener("click",event=>{const button=event.target.closest("button[data-prompt]");if(!button||input.disabled||input.closest("[data-turn-active=true]"))return;input.value=button.dataset.prompt;input.dispatchEvent(new Event("input",{bubbles:true}));input.focus();});}}catch(e){document.querySelector("#assistant-status").textContent="Assistant unavailable. Public data buttons remain usable.";console.error(e);}
