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
