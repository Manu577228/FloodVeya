import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read = name => readFileSync(new URL("../"+name,import.meta.url),"utf8");
test("intelligence desk preserves unique runtime mount slots and public read controls",()=>{
  const html=read("index.html");
  for(const slot of ["header","chat","agents","settings"])assert.equal(html.split('data-ns-slot="'+slot+'"').length,2);
  for(const id of ["agent-app","assistant-status","theme-toggle","graph","evidence","result","evidence-view"])assert.equal(html.split('id="'+id+'"').length,2);
  assert.match(html,/assistant\.css/);
  assert.match(html,/site\.js/);
});
test("presentation retains runtime boot, both themes and text-only evidence rendering",()=>{
  const js=read("site.js"),css=read("desk.css");
  assert.match(js,/boot\("#agent-app"/);
  assert.match(js,/hydrogrid-desk-theme/);
  assert.match(js,/exerciseGraph,evidence/);
  assert.match(js,/JSON\.stringify\(data,null,2\)/);
  assert.doesNotMatch(js,/\.innerHTML\s*=/);
  assert.match(css,/data-theme="dark"/);
  assert.match(css,/prefers-reduced-motion/);
  assert.match(css,/\.ns-consent/);
});

test("live example prompts and funded mode survive the redesign",()=>{const html=read("index.html"),js=read("site.js"),css=read("desk.css");assert.equal((html.match(/data-prompt=/g)||[]).length,6);assert.match(html,/id="demo-mode"/);assert.match(js,/publisher_funded/);assert.match(js,/input\.value=button\.dataset\.prompt/);assert.match(css,/\.example-grid/);});

test("command center shows grounded historical metrics and responsive navigation",()=>{
  const html=read("index.html"),js=read("site.js"),css=read("desk.css");
  for(const id of ["summary-reports","summary-critical","summary-scenarios","overview","trust"])assert.equal(html.split('id="'+id+'"').length,2);
  assert.match(js,/const summary=evidence\(\)/);
  assert.match(html,/Conceptual network illustration, not a live map/);
  assert.match(css,/\.app-shell/);
  assert.match(css,/@media\(max-width:650px\)/);
  assert.match(html,/Simulation only\. By design\./);
});
test("chat uses compact supported markup and readable contained tables",()=>{
  const css=read("desk.css"),net=JSON.parse(read("hydrogrid.hocon"));
  assert.match(net.tools[0].instructions,/never emit LaTeX delimiters/);
  assert.match(net.tools[0].instructions,/never label a snapshot with no closures as a hypothetical closure/);
  assert.match(css,/\.ns-msg\.bot\.ns-rich/);
  assert.match(css,/\.ns-table-scroll\{max-width:100%;overflow-x:auto/);
  assert.match(css,/table-layout:auto/);
});


test("developer navigation links to the canonical Aria voice guide",()=>{
  const html=read("index.html");
  assert.match(html,/href="https:\/\/floodveya-voice-guide\.vercel\.app\/"[^>]*>[\s\S]*?<span>Aria voice guide<\/span>/);
  assert.doesNotMatch(html,/href="\.\/aria\/"/);
});
