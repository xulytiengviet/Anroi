import test from "node:test";
import assert from "node:assert/strict";
import {inspectAPK,PROFILES,browserCapabilities} from "../docs/sdk.mjs";
function zip(names){const chunks=[],central=[];let off=0;for(const name of names){const n=Buffer.from(name),l=Buffer.alloc(30+n.length);l.writeUInt32LE(0x04034b50);l.writeUInt16LE(n.length,26);n.copy(l,30);chunks.push(l);const c=Buffer.alloc(46+n.length);c.writeUInt32LE(0x02014b50);c.writeUInt16LE(n.length,28);c.writeUInt32LE(off,42);n.copy(c,46);central.push(c);off+=l.length;}const dir=Buffer.concat(central),e=Buffer.alloc(22);e.writeUInt32LE(0x06054b50);e.writeUInt16LE(names.length,8);e.writeUInt16LE(names.length,10);e.writeUInt32LE(dir.length,12);e.writeUInt32LE(off,16);return new Blob([...chunks,dir,e]);}
test("ARM64 candidate",async()=>{const r=await inspectAPK(zip(["AndroidManifest.xml","classes.dex","lib/arm64-v8a/libx.so"]));assert.equal(r.arm64,"candidate");assert.equal(r.signature,"unverified");});
test("Java-only",async()=>assert.equal((await inspectAPK(zip(["AndroidManifest.xml","classes.dex"]))).arm64,"no-native-libs"));
test("32 bit only",async()=>assert.equal((await inspectAPK(zip(["AndroidManifest.xml","lib/armeabi-v7a/libx.so"]))).arm64,"unsupported-native-abi"));
test("invalid zip and missing manifest",async()=>{await assert.rejects(inspectAPK(new Blob(["bad"])));await assert.rejects(inspectAPK(zip(["classes.dex"])));});
test("traversal, duplicates and bundles",async()=>{for(const n of [["AndroidManifest.xml","../bad"],["AndroidManifest.xml","AndroidManifest.xml"],["AndroidManifest.xml","toc.pb"]])await assert.rejects(inspectAPK(zip(n)));});
test("profiles never claim boot verified",()=>{assert.equal(PROFILES.length,17);assert.equal(PROFILES[0].status,"upstream");assert.equal(PROFILES.filter(p=>p.status==="unavailable").length,16);assert.equal(browserCapabilities({}).webgl2,false);});
