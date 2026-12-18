const API = "https://api.github.com";
const ROOT = "workspace";
const MANIFEST = ROOT + "/manifest.json";
const json = (data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","access-control-allow-origin":"*","access-control-allow-methods":"GET,PUT,DELETE,OPTIONS","access-control-allow-headers":"content-type"}});

async function gh(env,path,options={}) {
  const response=await fetch(API+path,{...options,headers:{"accept":"application/vnd.github+json","authorization":"Bearer "+env.GITHUB_TOKEN,"x-github-api-version":"2022-11-28","content-type":"application/json",...(options.headers||{})}});
  const body=await response.text();
  if(!response.ok) throw new Error("GitHub API "+response.status+": "+body.slice(0,400));
  return body?JSON.parse(body):null;
}
const repo=env=>"/repos/"+env.GITHUB_OWNER+"/"+env.GITHUB_REPO;
async function readFile(env,path) {
  try { const file=await gh(env,repo(env)+"/contents/"+path+"?ref="+encodeURIComponent(env.GITHUB_BRANCH||"main")); return {sha:file.sha,content:atob(file.content.replace(/\n/g,""))}; }
  catch(e){ if(String(e).includes("404")) return null; throw e; }
}
async function readManifest(env) {
  const file=await readFile(env,MANIFEST);
  if(!file)return {sha:null,items:[],revision:null};
  const manifest=JSON.parse(file.content);
  return {sha:file.sha,items:Array.isArray(manifest.items)?manifest.items:[],revision:manifest.revision||null};
}
function bytesToB64(bytes){let out="";for(let i=0;i<bytes.length;i+=0x8000)out+=String.fromCharCode(...bytes.subarray(i,i+0x8000));return btoa(out)}
async function readBlob(env,path){const file=await readFile(env,path);if(!file)return null;return Uint8Array.from(atob(file.content),c=>c.charCodeAt(0))}
async function writeFiles(env,changes,expectedRevision) {
  const branch=env.GITHUB_BRANCH||"main";
  const ref=await gh(env,repo(env)+"/git/ref/heads/"+branch);
  const parent=ref.object.sha;
  if(expectedRevision && expectedRevision!==parent) throw Object.assign(new Error("Workspace changed on another device. Refresh and retry."),{status:409});
  const base=await gh(env,repo(env)+"/git/commits/"+parent);
  const tree=[];
  for(const [path,value] of Object.entries(changes)){
    if(value===null){tree.push({path,mode:"100644",type:"blob",sha:null});continue}
    const blob=await gh(env,repo(env)+"/git/blobs",{method:"POST",body:JSON.stringify({content:typeof value==="string"?value:bytesToB64(value),encoding:typeof value==="string"?"utf-8":"base64"})});
    tree.push({path,mode:"100644",type:"blob",sha:blob.sha});
  }
  const newTree=await gh(env,repo(env)+"/git/trees",{method:"POST",body:JSON.stringify({base_tree:base.tree.sha,tree})});
  const commit=await gh(env,repo(env)+"/git/commits",{method:"POST",body:JSON.stringify({message:"MCI workspace sync",tree:newTree.sha,parents:[parent]})});
  await gh(env,repo(env)+"/git/refs/heads/"+branch,{method:"PATCH",body:JSON.stringify({sha:commit.sha,force:false})});
  return commit.sha;
}
async function loadBlob(env,id){
  const m=await readManifest(env);const item=m.items.find(x=>x.id===id);
  if(!item||!item.blobPath)return null;
  const file=await readFile(env,item.blobPath);
  if(!file)return null;
  const raw=Uint8Array.from(atob(file.content),c=>c.charCodeAt(0));
  return new Response(raw,{headers:{"content-type":item.mime||"application/octet-stream","cache-control":"no-store","access-control-allow-origin":"*"}});
}
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(request.method==="OPTIONS")return new Response(null,{status:204,headers:{"access-control-allow-origin":"*","access-control-allow-methods":"GET,PUT,DELETE,OPTIONS","access-control-allow-headers":"content-type"}});
  if(!url.pathname.startsWith("/api/"))return env.ASSETS.fetch(request);
  if(!env.GITHUB_TOKEN||!env.GITHUB_OWNER||!env.GITHUB_REPO)return json({error:"GitHub storage is not configured. Set GITHUB_TOKEN, GITHUB_OWNER and GITHUB_REPO Worker secrets."},503);
  try {
   if(url.pathname==="/api/workspace"&&request.method==="GET"){
    const m=await readManifest(env);const ref=await gh(env,repo(env)+"/git/ref/heads/"+(env.GITHUB_BRANCH||"main"));
    return json({items:m.items,revision:ref.object.sha});
   }
   if(url.pathname==="/api/workspace/items"&&request.method==="PUT"){
    const body=await request.json();const m=await readManifest(env);const ref=await gh(env,repo(env)+"/git/ref/heads/"+(env.GITHUB_BRANCH||"main"));
    if(body.revision&&body.revision!==ref.object.sha)return json({error:"Workspace changed on another device. Refresh and retry."},409);
    const incoming=Array.isArray(body.items)?body.items:[];const map=new Map(m.items.map(x=>[x.id,x]));for(const x of incoming)map.set(x.id,x);
    const revision=await writeFiles(env,{[MANIFEST]:JSON.stringify({version:1,updatedAt:new Date().toISOString(),items:[...map.values()]},null,2)},ref.object.sha);
    return json({revision});
   }
   const fileMatch=url.pathname.match(/^\\/api\\/files\\/([^/]+)$/);
   if(fileMatch&&request.method==="GET"){
    const m=await readManifest(env);const item=m.items.find(x=>x.id===decodeURIComponent(fileMatch[1]));
    if(!item||!item.blobPath)return json({error:"File not found"},404);
    const bytes=await readBlob(env,item.blobPath);if(!bytes)return json({error:"File content missing"},404);
    return new Response(bytes,{headers:{"content-type":item.mime||"application/octet-stream","cache-control":"no-store","access-control-allow-origin":"*"}});
   }
   const itemMatch=url.pathname.match(/^\/api\/workspace\/items\/([^/]+)$/);
   if(itemMatch){
    const id=decodeURIComponent(itemMatch[1]),body=request.method==="PUT"?await request.json():{};
    const m=await readManifest(env);const ref=await gh(env,repo(env)+"/git/ref/heads/"+(env.GITHUB_BRANCH||"main"));
    if(body.revision&&body.revision!==ref.object.sha)return json({error:"Workspace changed on another device. Refresh and retry."},409);
    let items=m.items.filter(x=>x.id!==id);
    if(request.method==="PUT"){if(!body.item||body.item.id!==id)return json({error:"Invalid item payload"},400);items.push(body.item)}
    else if(request.method!=="DELETE")return json({error:"Method not allowed"},405);
    let blobPath=null;const changes={};if(body.fileData){const match=String(body.fileData).match(/^data:([^;,]+)?;base64,(.*)$/s);if(!match)return json({error:'Invalid file data'},400);blobPath=ROOT+'/files/'+encodeURIComponent(id)+'/'+String(body.item.name||'upload').replace(/[^a-zA-Z0-9._-]/g,'_');const bytes=Uint8Array.from(atob(match[2]),c=>c.charCodeAt(0));changes[blobPath]=bytes;body.item.blobPath=blobPath;body.item.mime=match[1]||body.item.mime||'application/octet-stream'}else if(body.item.kind==='file'){const oldItem=m.items.find(x=>x.id===id);if(oldItem&&oldItem.blobPath)body.item.blobPath=oldItem.blobPath}const revision=await writeFiles(env,{...changes,[MANIFEST]:JSON.stringify({version:1,updatedAt:new Date().toISOString(),items},null,2)},ref.object.sha);
    return json({revision});
   }
   const fileMatch=url.pathname.match(/^\/api\/files\/([^/]+)$/);
   if(fileMatch){
    const id=decodeURIComponent(fileMatch[1]);
    if(request.method==="GET"){const response=await loadBlob(env,id);return response||json({error:"File not found"},404)}
    if(request.method==="PUT"){
      const body=await request.json();if(typeof body.data!=="string"||!body.data.startsWith("data:"))return json({error:"File data must be a data URL"},400);
      const match=body.data.match(/^data:([^;,]+)?;base64,(.*)$/s);if(!match)return json({error:"Unsupported file encoding"},400);
      const bytes=Uint8Array.from(atob(match[2]),c=>c.charCodeAt(0));const path=ROOT+"/files/"+id+"/"+String(body.name||"upload").replace(/[^a-zA-Z0-9._-]/g,"_");
      const m=await readManifest(env);const ref=await gh(env,repo(env)+"/git/ref/heads/"+(env.GITHUB_BRANCH||"main"));
      const revision=await writeFiles(env,{[path]:bytes},ref.object.sha);
      return json({path,revision});
    }
   }
   return json({error:"Unknown API route"},404);
  }catch(e){return json({error:e.message||"Storage error"},e.status||500)}
 }
};
