// SPDX-License-Identifier: MIT
// Localized overlay; validates every replacement before writing any file.
import {readFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
const root=resolve(process.argv[2] ?? "unkernel");
const maps=JSON.parse(readFileSync(new URL("./vi-overlay.json",import.meta.url),"utf8"));
const edits=[];
for(const [path,pairs] of Object.entries(maps)){
 const file=resolve(root,path), old=readFileSync(file,"utf8"); let next=old;
 for(const [a,b] of pairs){if(next.includes(a))next=next.split(a).join(b);else if(!next.includes(b))throw new Error("Upstream changed: "+path+" / "+a);}
 edits.push([file,next,old]);
}
if(!process.argv.includes("--check"))for(const [file,next,old] of edits)if(next!==old)writeFileSync(file,next);
console.log("Anroi overlay: "+edits.length+" files validated"+(process.argv.includes("--check")?" (check only)":""));
