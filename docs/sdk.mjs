// SPDX-License-Identifier: MIT
export const VERSION="1.0.0-rc.1";
export const LOCAL_URL="http://127.0.0.1:8497/";
export const PROFILES=Object.freeze(Array.from({length:17},(_,i)=>Object.freeze({android:17-i,api:[37,36,35,34,33,32,30,29,28,27,25,23,22,19,18,10,4][i],status:i===0?"upstream":"unavailable",abi:i===0?"arm64-v8a":null})));
/* Bounded ZIP central-directory inspection; never decompresses or executes entries. */
const MAX_DIR=16*1024*1024,MAX_ENTRIES=30000;
const read=async(blob,offset,len)=>new DataView(await blob.slice(offset,offset+len).arrayBuffer());
const fail=(msg)=>{throw new Error(msg);};
export async function inspectAPK(blob){
 if(!blob||!Number.isSafeInteger(blob.size)||blob.size<22)fail("Tệp ZIP/APK không hợp lệ.");
 const start=Math.max(0,blob.size-65557),tail=await read(blob,start,blob.size-start);
 let e=-1;
 for(let i=tail.byteLength-22;i>=0;i--){if(tail.getUint32(i,true)===0x06054b50&&i+22+tail.getUint16(i+20,true)===tail.byteLength){e=i;break;}}
 if(e<0)fail("Không tìm thấy thư mục ZIP.");
 const count=tail.getUint16(e+10,true),size=tail.getUint32(e+12,true),offset=tail.getUint32(e+16,true);
 if(tail.getUint16(e+4,true)||tail.getUint16(e+6,true)||tail.getUint16(e+8,true)!==count||count===65535||size===0xffffffff||offset===0xffffffff)fail("Không hỗ trợ ZIP64 hoặc ZIP nhiều đĩa.");
 if(count>MAX_ENTRIES||size>MAX_DIR||offset+size!==start+e)fail("Thư mục ZIP vượt giới hạn hoặc sai cấu trúc.");
 const dir=await read(blob,offset,size),names=new Set(),abis=new Set(),decoder=new TextDecoder("utf-8",{fatal:true});
 let p=0,dex=0,expanded=0;
 for(let i=0;i<count;i++){
  if(p+46>size||dir.getUint32(p,true)!==0x02014b50)fail("Mục ZIP bị hỏng.");
  const flags=dir.getUint16(p+8,true),method=dir.getUint16(p+10,true),compressed=dir.getUint32(p+20,true),uncompressed=dir.getUint32(p+24,true),nl=dir.getUint16(p+28,true),xl=dir.getUint16(p+30,true),cl=dir.getUint16(p+32,true),local=dir.getUint32(p+42,true),end=p+46+nl+xl+cl;
  if(!nl||end>size||local+30>offset||compressed>offset||compressed===0xffffffff||uncompressed===0xffffffff||dir.getUint16(p+34,true)||flags&1||![0,8].includes(method))fail("Mục ZIP không được hỗ trợ.");
  const name=decoder.decode(new Uint8Array(dir.buffer,p+46,nl));
  if(name.startsWith("/")||name.includes("\\")||name.includes("\0")||name.split("/").includes("..")||names.has(name))fail("Tên mục ZIP không an toàn hoặc trùng.");
  names.add(name);expanded+=uncompressed;
  const abi=/^lib\/([^/]+)\/[^/]+\.so$/.exec(name);if(abi)abis.add(abi[1]);
  if(/^classes(?:\d+)?\.dex$/.test(name))dex++;
  p=end;
 }
 if(p!==size||!names.has("AndroidManifest.xml"))fail("Không tìm thấy AndroidManifest.xml ở gốc APK.");
 if(names.has("BundleConfig.pb")||names.has("toc.pb"))fail("Gói bundle không phải APK đơn.");
 const architectures=[...abis].sort();
 return {bytes:blob.size,entries:count,dex,expandedBytes:expanded,abis:architectures,arm64:abis.has("arm64-v8a")?"candidate":abis.size?"unsupported-native-abi":"no-native-libs",signature:"unverified",manifest:"present-not-parsed",install:"not-tested"};
}
export function browserCapabilities(g=globalThis){
 let webgl2=false;try{webgl2=!!g.document?.createElement("canvas").getContext("webgl2");}catch{}
 return {secureContext:g.isSecureContext===true,crossOriginIsolated:g.crossOriginIsolated===true,wasm:typeof g.WebAssembly==="object",sharedMemory:typeof g.SharedArrayBuffer==="function",jspi:typeof g.WebAssembly?.Suspending==="function"&&typeof g.WebAssembly?.promising==="function",webgl2,opfs:typeof g.navigator?.storage?.getDirectory==="function",cores:g.navigator?.hardwareConcurrency??null};
}
