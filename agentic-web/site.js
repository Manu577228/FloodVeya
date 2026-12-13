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
try{const {boot}=await import("./runtime/index.js");const siteBase=new URL("./",import.meta.url).href;await boot("#agent-app",{originUrl:siteBase,sandboxWorkerUrl:new URL("runtime/sandbox-worker.js",siteBase).href});document.querySelector("#assistant-status").textContent="Assistant loaded. Configure your model provider in settings.";}catch(e){document.querySelector("#assistant-status").textContent="Assistant unavailable. Public data buttons remain usable.";console.error(e);}
