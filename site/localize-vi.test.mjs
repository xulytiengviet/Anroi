import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join,dirname} from "node:path";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
const script=fileURLToPath(new URL("./localize-vi.mjs",import.meta.url));
const map=JSON.parse(readFileSync(new URL("./vi-overlay.json",import.meta.url),"utf8"));
function fixture(){const root=mkdtempSync(join(tmpdir(),"anroi-"));for(const [path,pairs] of Object.entries(map)){const f=join(root,path);mkdirSync(dirname(f),{recursive:true});writeFileSync(f,pairs.map(([a])=>a).join("\n"));}return root;}
const run=(root,...args)=>spawnSync(process.execPath,[script,root,...args],{encoding:"utf8"});
test("check is nonmutating, apply is idempotent",()=>{const root=fixture();try{const f=join(root,"web/android.html"),before=readFileSync(f,"utf8");assert.equal(run(root,"--check").status,0);assert.equal(readFileSync(f,"utf8"),before);assert.equal(run(root).status,0);const after=readFileSync(f,"utf8");assert.match(after,/<html lang="vi">/);assert.equal(run(root).status,0);assert.equal(readFileSync(f,"utf8"),after);}finally{rmSync(root,{recursive:true,force:true});}});
test("missing upstream anchor prevents any write",()=>{const root=fixture();try{const f=join(root,"web/android.html"),before=readFileSync(f,"utf8");writeFileSync(join(root,"web/src/android-apk.ts"),"changed");assert.notEqual(run(root).status,0);assert.equal(readFileSync(f,"utf8"),before);}finally{rmSync(root,{recursive:true,force:true});}});
