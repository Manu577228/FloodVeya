import { exerciseGraph,evidence } from "./site-actions.js";
const fallbackToggle=document.querySelector("#groq-fallback");
if(fallbackToggle){
  const key="hydrogrid-groq-fallback";
  try{fallbackToggle.checked=localStorage.getItem(key)==="1";}catch{}
  fallbackToggle.addEventListener("change",()=>{try{localStorage.setItem(key,fallbackToggle.checked?"1":"0");}catch{fallbackToggle.checked=false;}});
}
const themeToggle=document.querySelector("#theme-toggle");
if(themeToggle){
  const key="hydrogrid-desk-theme";
  function applyTheme(theme){
    const dark=theme==="dark";
    document.documentElement.dataset.theme=dark?"dark":"light";
    themeToggle.setAttribute("aria-pressed",String(dark));
    themeToggle.setAttribute("aria-label",dark?"Switch to light mode":"Switch to dark mode");
    themeToggle.textContent=dark?"☀ Light mode":"☾ Dark mode";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content",dark?"#0b0e15":"#f5f6fa");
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
// Summary uses the same historical evidence source as the tools; never live telemetry.
const summary=evidence();
for(const [id,value] of [["summary-reports",summary.totalReports],["summary-critical",summary.criticalReports],["summary-scenarios",summary.scenarios]]){const node=document.getElementById(id);if(node)node.textContent=String(value);}
const navLinks=[...document.querySelectorAll('.sidebar a[href^="#"]')];
function updateNav(){const hash=location.hash||"#overview";for(const link of navLinks){const active=link.hash===hash;link.classList.toggle("selected",active);if(active)link.setAttribute("aria-current","location");else link.removeAttribute("aria-current");}}
window.addEventListener("hashchange",updateNav);updateNav();
const result=document.querySelector("#result");
const view=document.querySelector("#evidence-view");
function element(tag,cls,value){const node=document.createElement(tag);if(cls)node.className=cls;if(value!==undefined)node.textContent=String(value);return node;}
function metric(label,value){const card=element("div","metric");card.append(element("strong","",value),element("span","",label));return card;}
function showGraph(data){
  const grid=element("div","metric-grid");grid.append(metric("Exercise nodes",data.nodes.length),metric("Modeled roads",data.roads.length),metric("Closure IDs",data.blockedRoadIds.length));
  view.replaceChildren(element("h3","data-heading","Public road network"),grid,element("p","data-note",data.blockedRoadIds.length?"Modeled closure IDs: "+data.blockedRoadIds.join(", "):"No closures listed in this snapshot."),element("p","data-note","Synthetic graph snapshot only. Not live navigation or road safety advice."));
}
function showBenchmark(data){
  const grid=element("div","metric-grid");grid.append(metric("Synthetic reports",data.totalReports),metric("Critical reports",data.criticalReports),metric("Scenarios",data.scenarios));
  view.replaceChildren(element("h3","data-heading","Historical paired benchmark"),grid,element("p","data-note","Critical reports served — common denominator: "+data.criticalReports));
  for(const policy of data.policies){
    const row=element("div","policy-row");const meter=document.createElement("meter");meter.min=0;meter.max=data.criticalReports;meter.value=policy.criticalServed;meter.setAttribute("aria-label",policy.name+" critical reports served");row.append(element("span","",policy.name),meter,element("span","",policy.criticalServed+" / "+data.criticalReports));view.append(row);
  }
  view.append(element("p","data-note","Total served by policy: "+data.policies.map(p=>p.name+" "+p.totalServed+"/"+data.totalReports).join(" · ")),element("p","data-note",data.policyPopulations),element("p","data-note",data.limitations));
}
const buttons=[["graph",exerciseGraph,showGraph],["evidence",evidence,showBenchmark]].map(([id,read,render])=>({button:document.querySelector("#"+id),read,render}));
for(const {button,read,render} of buttons){
  button.setAttribute("aria-pressed","false");
  button.addEventListener("click",async()=>{
    for(const item of buttons){item.button.disabled=true;item.button.setAttribute("aria-pressed",String(item.button===button));}
    result.textContent="Reading…";view.replaceChildren(element("p","data-note","Reading public evidence…"));
    try{const data=await read();result.textContent=JSON.stringify(data,null,2);render(data);}
    catch(e){result.textContent="Unavailable: "+e.message;view.replaceChildren(element("p","data-note","Public evidence unavailable. Try again later."));}
    finally{for(const item of buttons)item.button.disabled=false;}
  });
}
try{const {boot}=await import("./runtime/index.js");const siteBase=new URL("./",import.meta.url).href;await boot("#agent-app",{originUrl:siteBase,sandboxWorkerUrl:new URL("runtime/sandbox-worker.js",siteBase).href});const manifest=await fetch(new URL("agent-manifest.json",siteBase)).then(r=>{if(!r.ok)throw Error("manifest unavailable");return r.json();});document.querySelector("#assistant-status").textContent=manifest.llm_router?.publisher_funded?"Free demo · no API key needed (limited allowance). BYOK is available in settings.":"Assistant loaded. Configure your model provider in settings.";const mode=document.querySelector("#demo-mode");if(mode)mode.textContent=manifest.llm_router?.publisher_funded?"READ ONLY / FREE DEMO":"READ ONLY / BYO MODEL";const examples=document.querySelector("#example-prompts");const input=document.querySelector("#agent-app #ns-input");if(examples&&input){examples.hidden=false;examples.addEventListener("click",event=>{const button=event.target.closest("button[data-prompt]");if(!button||input.disabled||input.closest("[data-turn-active=true]"))return;input.value=button.dataset.prompt;input.dispatchEvent(new Event("input",{bubbles:true}));input.focus();input.scrollIntoView({block:"nearest",behavior:"instant"});});}}catch(e){document.querySelector("#assistant-status").textContent="Assistant unavailable. Public data buttons remain usable.";console.error(e);}
