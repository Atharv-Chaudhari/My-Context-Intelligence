(()=>{'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const DB='mci-workspace-v2',STORE='items';let db,items=[],view='all',mode='list',currentFolder=null,selected=null,editing=null,expanded=new Set(),toastTimer,activeModule='files',inspectorTab='preview';
const API_BASE='/api';let remoteReady=false,remoteSyncing=false,remoteRevision=null;
const uid=()=>crypto.randomUUID?crypto.randomUUID():'mci-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const now=()=>new Date().toISOString();
const byId=id=>items.find(x=>x.id===id);
const children=id=>items.filter(x=>x.parentId===(id||null)&&!x.trashed);
const isFolder=x=>x&&x.kind==='folder';
const $safe=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
function toast(s){const e=$('#toast');e.textContent=s;e.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove('show'),2600)}
function fmtDate(s){if(!s)return '—';const d=new Date(s);const today=new Date();return d.toDateString()===today.toDateString()?'Today, '+d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):d.toLocaleDateString([],{month:'short',day:'numeric',year:'numeric'})}
function fmtSize(n=0){if(n<1024)return n+' B';if(n<1048576)return (n/1024).toFixed(1)+' KB';if(n<1073741824)return (n/1048576).toFixed(1)+' MB';return (n/1073741824).toFixed(1)+' GB'}
function typeName(x){if(x.kind==='folder')return 'Folder';if(x.kind==='note')return 'Markdown';const n=(x.name||'').split('.').pop().toLowerCase();return ({pdf:'PDF',doc:'Document',docx:'Document',xls:'Excel',xlsx:'Excel',ppt:'Presentation',pptx:'Presentation',txt:'Text',md:'Markdown',zip:'Archive',csv:'CSV',url:'Link',json:'JSON',js:'JavaScript',py:'Python',mp4:'Video',png:'Image',jpg:'Image',jpeg:'Image',svg:'Image',webp:'Image'})[n]||((x.mime||'File').split('/').pop().toUpperCase())}
function icon(x){if(x.kind==='folder')return '📁';if(x.kind==='note')return '▤';const t=typeName(x);return ({PDF:'▣',Document:'▤',Excel:'▦',Presentation:'▧',Archive:'▣',Image:'▧',Video:'▶',Text:'▤',Markdown:'▤',CSV:'▦'})[t]||'▧'}
function openDB(){return new Promise((res,rej)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE,{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function api(path,options={}){const res=await fetch(API_BASE+path,{...options,headers:{...(options.body?{'content-type':'application/json'}:{}),...(options.headers||{})}});if(!res.ok){let message='Storage request failed ('+res.status+')';try{const data=await res.json();message=data.error||message}catch{}throw Error(message)}return res.status===204?null:res.json()}
let syncQueue = Promise.resolve();
async function remoteLoad() {
  const localBeforeSync = await getAll();
  const data = await api('/workspace');
  if (!Array.isArray(data.items)) throw Error('Workspace manifest is invalid');
  remoteRevision = data.revision || null;
  if (data.items.length === 0 && localBeforeSync.length > 0) {
    remoteReady = true;
    await enqueueSync(async () => {
      const outgoing = [];
      for (const local of localBeforeSync) {
        const item = { ...local };
        if (item.kind === 'file' && item.blob) item.fileData = await blobToData(item.blob);
        delete item.blob;
        outgoing.push(item);
      }
      const saved = await api('/workspace', {
        method: 'PUT',
        body: JSON.stringify({ items: outgoing, revision: remoteRevision })
      });
      remoteRevision = saved.revision || remoteRevision;
    });
    items = await getAll();
    return;
  }
  const remote = [];
  for (const raw of data.items) {
    const item = { ...raw };
    delete item.blob;
    if (item.kind === 'file' && item.blobSha) {
      const response = await fetch(API_BASE + '/files/' + encodeURIComponent(item.id));
      if (!response.ok) throw Error('Could not download ' + item.name + ' (' + response.status + ')');
      item.blob = await response.blob();
    }
    remote.push(item);
  }
  await tx('readwrite', store => store.clear());
  for (const item of remote) await tx('readwrite', store => store.put(item));
  items = await getAll();
  remoteReady = true;
}
function enqueueSync(task) {
  const next = syncQueue.then(task, task);
  syncQueue = next.catch(() => {});
  return next;
}
async function refreshRemoteAfterConflict() {
  const data = await api('/workspace');
  if (!Array.isArray(data.items)) throw Error('Workspace manifest is invalid');
  remoteRevision = data.revision || null;
  const remote = [];
  for (const raw of data.items) {
    const item = { ...raw };
    if (item.kind === 'file' && item.blobSha) {
      const response = await fetch(API_BASE + '/files/' + encodeURIComponent(item.id));
      if (!response.ok) throw Error('Could not refresh ' + item.name);
      item.blob = await response.blob();
    }
    remote.push(item);
  }
  await tx('readwrite', store => store.clear());
  for (const item of remote) await tx('readwrite', store => store.put(item));
  items = await getAll();
}
async function remoteSave(item) {
  if (!remoteReady) return;
  return enqueueSync(async () => {
    const record = { ...item };
    let fileData = null;
    if (record.kind === 'file' && record.blob) fileData = await blobToData(record.blob);
    delete record.blob;
    const send = () => api('/workspace/items/' + encodeURIComponent(item.id), {
      method: 'PUT',
      body: JSON.stringify({ item: record, fileData, revision: remoteRevision })
    });
    try {
      const saved = await send();
      remoteRevision = saved.revision || remoteRevision;
    } catch (error) {
      if (!/409|another device|changed on another device/i.test(error.message)) throw error;
      await refreshRemoteAfterConflict();
      const saved = await send();
      remoteRevision = saved.revision || remoteRevision;
    }
  }).catch(error => {
    toast('Cloud sync failed: ' + error.message + '. Your local copy is still on this device.');
    throw error;
  });
}
async function remoteDelete(id) {
  if (!remoteReady) return;
  return enqueueSync(async () => {
    const send = () => api('/workspace/items/' + encodeURIComponent(id), {
      method: 'DELETE',
      body: JSON.stringify({ revision: remoteRevision })
    });
    try {
      const saved = await send();
      remoteRevision = saved.revision || remoteRevision;
    } catch (error) {
      if (!/409|another device|changed on another device/i.test(error.message)) throw error;
      await refreshRemoteAfterConflict();
      const saved = await send();
      remoteRevision = saved.revision || remoteRevision;
    }
  }).catch(error => {
    toast('Cloud delete failed: ' + error.message + '. Refresh and retry.');
    throw error;
  });
}
function tx(mode,fn){return new Promise((res,rej)=>{const t=db.transaction(STORE,mode),s=t.objectStore(STORE);let req;try{req=fn(s)}catch(e){rej(e);return}t.oncomplete=()=>res(req?.result);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error||Error('Database transaction aborted'))})}
const put=async x=>{await tx('readwrite',s=>s.put(x));if(remoteReady)await remoteSave(x)},del=async id=>{if(remoteReady)await remoteDelete(id);await tx('readwrite',s=>s.delete(id))},getAll=()=>tx('readonly',s=>s.getAll());
async function migrateLegacy(){if(items.length)return;try{const old=await new Promise((res,rej)=>{const r=indexedDB.open('mci-workspace-v1');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);r.onupgradeneeded=()=>{r.transaction.abort();rej(Error('No legacy workspace'))}});if(!old.objectStoreNames.contains('items')){old.close();return}const legacy=await new Promise((res,rej)=>{const t=old.transaction('items','readonly'),q=t.objectStore('items').getAll();q.onsuccess=()=>res(q.result||[]);q.onerror=()=>rej(q.error)});old.close();for(const item of legacy)await put(item);items=await getAll();if(items.length)toast('Previous browser workspace restored')}catch(e){/* no previous workspace exists */}}
async function seed(){if(items.length)return;const mk=(name,kind,parentId=null,extra={})=>({id:uid(),name,kind,parentId,created:now(),modified:now(),starred:false,trashed:false,...extra});const kb=mk('Knowledge Base','folder'),ai=mk('AI & Machine Learning','folder',kb.id),de=mk('Data Engineering','folder',kb.id),qc=mk('Quantum Computing','folder',kb.id),cv=mk('Computer Vision','folder',kb.id),docs=mk('Documents','folder'),media=mk('Media & Assets','folder'),projects=mk('Projects','folder'),personal=mk('Personal Notes','folder');const nn=mk('Neural Networks Notes.md','note',ai.id,{content:'# Neural Networks\\n\\nNeural networks are computational models inspired by biological neural systems.\\n\\n## Key Concepts\\n- Artificial neurons and layers\\n- Activation functions\\n- Backpropagation\\n- Gradient descent\\n\\n## Popular Architectures\\n\\n\`\`\`python\\nmodel = Sequential([\\n  Dense(128, activation=\"relu\"),\\n  Dense(64, activation=\"relu\"),\\n  Dense(10, activation=\"softmax\")\\n])\\n\`\`\`',size:320});for(const x of [kb,ai,de,qc,cv,docs,media,projects,personal,nn])await put(x);expanded.add(kb.id);expanded.add(ai.id);currentFolder=ai.id;items=await getAll()}
function pathOf(id){const a=[];while(id){const x=byId(id);if(!x)break;a.unshift(x.name);id=x.parentId}return a.length?' / '+a.join(' / '):'Workspace'}
function isDescendant(target,id){let x=byId(target);while(x){if(x.id===id)return true;x=byId(x.parentId)}return false}
function visibleItems(){let arr;if(view==='trash')arr=items.filter(x=>x.trashed);else if(view==='starred')arr=items.filter(x=>x.starred&&!x.trashed);else if(view==='recent')arr=items.filter(x=>!x.trashed).sort((a,b)=>(b.opened||b.modified).localeCompare(a.opened||a.modified)).slice(0,50);else if(view==='notes')arr=items.filter(x=>x.kind==='note'&&!x.trashed);else arr=children(currentFolder);const q=$('#search').value.trim().toLowerCase();if(q)arr=items.filter(x=>!x.trashed&&(x.name.toLowerCase().includes(q)||(x.kind==='note'&&(x.content||'').toLowerCase().includes(q))));const sort=$('#sort').value;return [...arr].sort((a,b)=>{if(a.kind!==b.kind)return a.kind==='folder'?-1:1;if(sort==='modified')return b.modified.localeCompare(a.modified);if(sort==='created')return b.created.localeCompare(a.created);if(sort==='size')return (b.size||0)-(a.size||0);if(sort==='type')return typeName(a).localeCompare(typeName(b));return a.name.localeCompare(b.name)})}
function render(){renderTree();renderFiles();renderCrumbs();renderStorage();const title=view==='all'?(currentFolder?byId(currentFolder)?.name||'Workspace':'Workspace'):view[0].toUpperCase()+view.slice(1);$('#pageTitle').textContent=title;$('#itemCount').textContent=visibleItems().length+' items';if(selected&&!byId(selected))selected=null;if(selected)renderInspector(byId(selected),inspectorTab);else clearInspector()}
function renderTree(){
 const root=$('#tree');root.replaceChildren();
 function branch(parent,depth){
  for(const x of children(parent).filter(i=>!i.trashed).sort((a,b)=>(a.kind==='folder'?0:1)-(b.kind==='folder'?0:1)||a.name.localeCompare(b.name))){
   const isFolder=x.kind==='folder',has=isFolder&&children(x.id).some(y=>!y.trashed);
   const row=$safe('div','tree-row '+(currentFolder===x.id?'selected':'')+(isFolder?' tree-folder':' tree-leaf'));
   row.style.paddingLeft=(7+depth*15)+'px';
   const caret=$safe('button','tree-caret',isFolder?(has?(expanded.has(x.id)?'▾':'▸'):'·'):'');
   caret.type='button';caret.disabled=!isFolder||!has;caret.setAttribute('aria-label',expanded.has(x.id)?'Collapse '+x.name:'Expand '+x.name);
   caret.onclick=e=>{e.stopPropagation();if(expanded.has(x.id))expanded.delete(x.id);else expanded.add(x.id);renderTree()};
   const ico=$safe('span','tree-icon',isFolder?'📁':x.kind==='note'?'▤':icon(x));
   const label=$safe('span','tree-label',x.name);
   row.append(caret,ico,label);
   row.onclick=()=>{if(isFolder){currentFolder=x.id;view='all';selected=null;render()}else{selectItem(x)}};
   root.append(row);
   if(isFolder&&expanded.has(x.id))branch(x.id,depth+1);
  }
 }
 branch(null,0);
}
function renderFiles(){const arr=visibleItems(),tbody=$('#fileRows'),grid=$('#gridItems');tbody.replaceChildren();grid.replaceChildren();$('#fileTable').hidden=mode!=='list';grid.hidden=mode!=='grid';$('#empty').hidden=arr.length!==0;for(const x of arr){const tr=$safe('tr',selected===x.id?'selected':'');const tdName=$safe('td'),wrap=$safe('div','file-name'),glyph=$safe('span','file-glyph '+x.kind,icon(x)),name=$safe('span','',x.name);wrap.append(glyph,name);tdName.append(wrap);const tdType=$safe('td','',typeName(x)),tdMod=$safe('td','',fmtDate(x.modified)),tdSize=$safe('td','',x.kind==='folder'?'—':fmtSize(x.size||0)),tdMore=$safe('td');const more=$safe('button','row-menu','•••');more.type='button';more.setAttribute('aria-label','Item actions');more.onclick=e=>{e.stopPropagation();showMenu(x,e)};tdMore.append(more);tr.append(tdName,tdType,tdMod,tdSize,tdMore);tr.onclick=()=>selectItem(x);tr.ondblclick=()=>openItem(x);tbody.append(tr);
const card=$safe('button','grid-card');card.type='button';card.append($safe('span','file-glyph '+x.kind,icon(x)),$safe('strong','',x.name),$safe('small','',typeName(x)+' · '+fmtDate(x.modified)));card.onclick=()=>selectItem(x);card.ondblclick=()=>openItem(x);grid.append(card)}}
function renderCrumbs(){const el=$('#breadcrumbs');el.replaceChildren();const home=$safe('span','home-crumb','⌂');home.title='Workspace root';home.onclick=()=>{currentFolder=null;view='all';selected=null;render()};el.append(home);if(view!=='all'){el.append($safe('span','crumb-arrow','›'),$safe('b','',view[0].toUpperCase()+view.slice(1)));return}const chain=[];let x=byId(currentFolder);while(x){chain.unshift(x);x=byId(x.parentId)}for(const f of chain){const b=$safe('b','',f.name);b.onclick=()=>{currentFolder=f.id;selected=null;render()};el.append($safe('span','crumb-arrow','›'),b)}}
function clearInspector(){inspectorTab='preview';$('#inspector').classList.remove('open');const body=$('#inspectorBody');body.replaceChildren($safe('div','preview-placeholder','Select a file or note to preview it.'));$('#inspectorName').textContent='Preview';$$('.inspector-tab').forEach(t=>t.classList.toggle('active',t.dataset.tab==='preview'))}
function selectItem(x){const changed=selected!==x.id;selected=x.id;if(changed)inspectorTab='preview';$('#inspector').classList.add('open');x.opened=now();put(x).catch(()=>{});render();if(x.kind==='folder'){inspectorTab='preview';$('#inspectorName').textContent=x.name;const b=$('#inspectorBody');b.replaceChildren($safe('h3','',x.name),$safe('p','',children(x.id).length+' items in this folder.'));const btn=$safe('button','btn primary','Open folder');btn.onclick=()=>{currentFolder=x.id;expanded.add(x.id);render()};b.append(btn)}}
function renderInspector(x,tab='preview'){if(!x)return clearInspector();inspectorTab=tab;$('#inspectorName').textContent=x.name;const body=$('#inspectorBody');body.replaceChildren();const tabs=$$('.inspector-tab');tabs.forEach(t=>t.classList.toggle('active',t.dataset.tab===tab));if(tab==='info'){const details=$safe('div','detail-list');[['Name',x.name],['Type',typeName(x)],['Created',fmtDate(x.created)],['Modified',fmtDate(x.modified)],['Size',x.kind==='folder'?'—':fmtSize(x.size||0)],['Location',pathOf(x.parentId)]].forEach(([a,b])=>{const row=$safe('div','detail-row');row.append($safe('span','',a),$safe('span','',b));details.append(row)});body.append(details);return}if(tab==='edit'&&x.kind==='note'){const title=$safe('input','title-input');title.value=x.name.replace(/\\.md$/i,'');const editor=$safe('textarea','note-editor');editor.value=x.content||'';const save=$safe('button','btn primary','Save changes');save.onclick=async()=>{x.name=(title.value.trim()||'Untitled').replace(/\\.md$/i,'')+'.md';x.content=editor.value;x.size=new Blob([x.content]).size;x.modified=now();await put(x);await refresh();toast('Note saved')};body.append(title,editor,save);return}if(x.kind==='note'){const h=$safe('h2','',x.name.replace(/\\.md$/i,''));body.append(h);const content=$safe('article','preview-content');content.textContent=x.content||'Empty note';body.append(content)}else if(x.kind==='file'){const blob=x.blob;if(!blob){body.append($safe('p','','File contents are unavailable in this browser database.'));}else if((x.mime||'').startsWith('image/')){const img=$safe('img','preview-image');img.alt=x.name;img.src=URL.createObjectURL(blob);body.append(img)}else if(x.mime==='application/pdf'){const frame=$safe('iframe','preview-frame');frame.src=URL.createObjectURL(blob);frame.title=x.name;body.append(frame)}else if((x.mime||'').startsWith('video/')){const v=$safe('video','preview-frame');v.controls=true;v.src=URL.createObjectURL(blob);body.append(v)}else if((x.mime||'').startsWith('audio/')){const a=$safe('audio','');a.controls=true;a.src=URL.createObjectURL(blob);body.append(a)}else if((x.mime||'').startsWith('text/')||/\\.(txt|md|csv|json|js|py|html|css|xml|log)$/i.test(x.name)){const pre=$safe('pre','preview-content');blob.text().then(t=>{if(selected===x.id)pre.textContent=t});body.append(pre)}else body.append($safe('p','','Preview is not supported for this file type. You can download it.'))}
const actions=$safe('div','inspector-actions');[['Open',()=>openItem(x)],['Download',()=>download(x)],['Rename',()=>rename(x)],['Move',()=>move(x)],['Star',()=>toggleStar(x)],['Delete',()=>trash(x)]].forEach(([label,fn])=>{const b=$safe('button','',label);b.onclick=fn;actions.append(b)});body.append(actions)}
async function refresh(){items=await getAll();render()}
async function createFolder(parent=currentFolder){const name=prompt('Folder name');if(!name||!name.trim())return;const clean=name.trim();if(children(parent).some(x=>x.name.toLowerCase()===clean.toLowerCase())){toast('A folder or file with that name already exists here');return}const x={id:uid(),name:clean,kind:'folder',parentId:parent||null,created:now(),modified:now(),starred:false,trashed:false};await put(x);if(parent)expanded.add(parent);await refresh();currentFolder=parent||null;toast('Folder created')}
function openEditor(x=null,parent=currentFolder){editing=x?.id||null;$('#noteTitle').value=x?x.name.replace(/\\.md$/i,''):'';$('#noteBody').value=x?.content||'';$('#saveNote').dataset.parent=parent||'';$('#editorModal').classList.add('open');$('#editorModal').setAttribute('aria-hidden','false');$('#noteTitle').focus()}
async function saveNote(){const name=($('#noteTitle').value.trim()||'Untitled').replace(/\\.md$/i,'')+'.md',content=$('#noteBody').value,old=editing?byId(editing):null;const x={...(old||{}),id:old?.id||uid(),name,kind:'note',parentId:old?old.parentId:($('#saveNote').dataset.parent||null),content,created:old?.created||now(),modified:now(),size:new Blob([content]).size,starred:old?.starred||false,trashed:false};await put(x);editing=x.id;closeEditor();await refresh();selectItem(x);toast('Note saved')}
function closeEditor(){$('#editorModal').classList.remove('open');$('#editorModal').setAttribute('aria-hidden','true')}
async function uploadFiles(fileList,parent=currentFolder){const files=[...fileList];if(!files.length)return;for(const f of files){const x={id:uid(),name:f.name,kind:'file',parentId:parent||null,created:now(),modified:now(),size:f.size,mime:f.type||'application/octet-stream',blob:f,starred:false,trashed:false};await put(x)}await refresh();toast(files.length+' file(s) uploaded')}
async function download(x){if(x.kind==='folder'){const data=items.filter(i=>i.id===x.id||isDescendant(i.id,x.id));const exported=[];for(const item of data){const copy={...item};if(item.blob){copy.blobData=await blobToData(item.blob);delete copy.blob}exported.push(copy)}const blob=new Blob([JSON.stringify({format:'mci-folder-export',version:2,items:exported},null,2)],{type:'application/json'});saveBlob(blob,x.name+'.json');return}const blob=x.kind==='note'?new Blob([x.content||''],{type:'text/markdown'}):x.blob;if(!blob){toast('File data not found');return}saveBlob(blob,x.name)}
function saveBlob(blob,name){const url=URL.createObjectURL(blob),a=$safe('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000)}
async function rename(x){const name=prompt('Rename item',x.name);if(!name?.trim()||name.trim()===x.name)return;if(children(x.parentId).some(y=>y.id!==x.id&&y.name.toLowerCase()===name.trim().toLowerCase())){toast('That name already exists in this folder');return}x.name=name.trim();x.modified=now();await put(x);await refresh();toast('Renamed')}
async function move(x){const folders=items.filter(i=>i.kind==='folder'&&!i.trashed&&i.id!==x.id&&!isDescendant(i.id,x.id));const options=['Workspace root',...folders.map(f=>pathOf(f.id)+' / '+f.name)];const choice=prompt('Enter destination number:\\n'+options.map((v,i)=>i+': '+v).join('\\n'),'0');if(choice===null)return;const n=Number(choice);if(!Number.isInteger(n)||n<0||n>=options.length){toast('Invalid destination');return}x.parentId=n===0?null:folders[n-1].id;x.modified=now();await put(x);await refresh();toast('Moved successfully')}
async function copyItem(x){const source=[x,...items.filter(i=>i.id!==x.id&&isDescendant(i.id,x.id))];const ids=new Map(source.map(i=>[i.id,uid()]));for(const item of source){const clone={...item,id:ids.get(item.id),parentId:item.id===x.id?x.parentId:(ids.get(item.parentId)||item.parentId),name:item.id===x.id?item.name.replace(/(\\.[^.]+)$/,' copy$1')+'':item.name,created:now(),modified:now(),starred:false,trashed:false};await put(clone)}await refresh();toast(source.length>1?'Folder and contents copied':'Copy created')}
async function toggleStar(x){x.starred=!x.starred;x.modified=now();await put(x);await refresh();toast(x.starred?'Added to Starred':'Removed from Starred')}
async function trash(x){if(!confirm('Move "'+x.name+'" to Trash?'))return;const affected=[x,...(x.kind==='folder'?items.filter(i=>i.id!==x.id&&isDescendant(i.id,x.id)):[])];for(const item of affected){item.trashed=true;item.modified=now();await put(item)}selected=null;await refresh();toast('Moved to Trash')}
async function restore(x){const affected=[x,...(x.kind==='folder'?items.filter(i=>i.id!==x.id&&isDescendant(i.id,x.id)):[])];for(const item of affected){item.trashed=false;item.modified=now();await put(item)}await refresh();toast('Restored')}
async function permanentDelete(x){if(!confirm('Permanently delete "'+x.name+'"? This cannot be undone.'))return;const remove=async item=>{for(const c of items.filter(i=>i.parentId===item.id))await remove(c);await del(item.id)};await remove(x);selected=null;await refresh();toast('Permanently deleted')}
function showMenu(x,e){e.preventDefault();const m=$('#contextMenu');m.replaceChildren();const opts=x.trashed?[['Restore',()=>restore(x)],['Delete permanently',()=>permanentDelete(x)]]:[['Open',()=>openItem(x)],['Preview',()=>{selectItem(x);renderInspector(x,'preview')}],['Edit',()=>x.kind==='note'?openEditor(x):toast('This file type cannot be edited here')],['Download',()=>download(x)],['Share',()=>toast('Sharing requires cloud storage and user permissions')],['Rename',()=>rename(x)],['Move',()=>move(x)],['Copy',()=>copyItem(x)],['Delete',()=>trash(x)],['Properties',()=>{selectItem(x);renderInspector(x,'info')}]];for(const [label,fn] of opts){const b=$safe('button','',label);if(label==='Delete'||label==='Delete permanently')b.classList.add('danger');b.onclick=()=>{m.hidden=true;fn()};m.append(b)}m.hidden=false;const r=m.getBoundingClientRect();m.style.left=Math.max(8,Math.min(e.clientX,innerWidth-r.width-8))+'px';m.style.top=Math.max(8,Math.min(e.clientY,innerHeight-r.height-8))+'px'}
function renderStorage(){const total=items.filter(x=>!x.trashed).reduce((s,x)=>s+(x.size||0),0);$('#storageText').textContent=fmtSize(total)+' / 10 GB';const pct=Math.min(100,total/10e9*100);$('#storagePercent').textContent=Math.round(pct)+'%';$('#storageBar').style.width=pct+'%'}
async function exportBackup(){const out=[];for(const x of items){const o={...x};if(x.blob){o.blobData=await blobToData(x.blob);delete o.blob}out.push(o)}saveBlob(new Blob([JSON.stringify({format:'mci-workspace-backup',version:2,exportedAt:now(),items:out})],{type:'application/json'}),'mci-workspace-backup.json');toast('Backup exported')}
function blobToData(blob){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(blob)})}
async function restoreBackup(file){try{const data=JSON.parse(await file.text());if(data.format!=='mci-workspace-backup'||!Array.isArray(data.items))throw Error('Invalid MCI backup');if(!confirm('Import '+data.items.length+' workspace items?'))return;for(const o of data.items){if(o.blobData){const [head,b64]=o.blobData.split(',');const mime=(head.match(/:(.*?);/)||[])[1]||'application/octet-stream';const bin=atob(b64),bytes=Uint8Array.from(bin,c=>c.charCodeAt(0));o.blob=new Blob([bytes],{type:mime});delete o.blobData}await put(o)}await refresh();toast('Backup restored')}catch(e){toast('Restore failed: '+e.message)}}
function switchView(v){view=v;currentFolder=null;selected=null;$$('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===v));render()}
function openItem(x){if(x.kind==='folder'){currentFolder=x.id;view='all';expanded.add(x.id);selected=null;render();return}selectItem(x);if(x.kind==='note')renderInspector(x,'edit')}
function setMode(m){mode=m;$$('.view-toggle').forEach(b=>b.classList.toggle('selected',b.dataset.mode===m));renderFiles()}
function setModule(module){activeModule=module;$$('.module').forEach(b=>{b.classList.toggle('selected',b.dataset.module===module);b.classList.remove('active')});if(module==='notes'){switchView('notes');return}if(module==='files'||module==='workspace'){switchView('all');return}if(module==='settings'){toast('Settings: theme, workspace backup and restore are available here.');return}toast(module==='graph'?'Knowledge Graph is not connected to a graph data service yet.':module==='library'?'Learning Library is ready for folders and documents.':'Labs workspace is ready for interactive content.')}
function init(){
 const $id=id=>document.getElementById(id);
 $('#newMenu').addEventListener('click',e=>{e.stopPropagation();$('#newDropdown').hidden=!$('#newDropdown').hidden});
 $('#newFolder').addEventListener('click',()=>{$('#newDropdown').hidden=true;createFolder()});
 $('#newNote').addEventListener('click',()=>{$('#newDropdown').hidden=true;openEditor()});
 $('#addRoot').addEventListener('click',()=>createFolder(null));
 $('#emptyNote').addEventListener('click',()=>openEditor());
 $('#saveNote').addEventListener('click',saveNote);
 $('#closeEditor').addEventListener('click',closeEditor);$('#cancelEditor').addEventListener('click',closeEditor);
 $('#closeInspector').addEventListener('click',()=>{selected=null;clearInspector();renderFiles()});
 $('#upload').addEventListener('change',e=>{uploadFiles(e.target.files);e.target.value=''});
 $('#backupBtn').addEventListener('click',exportBackup);
 $('#restoreBtn').addEventListener('click',()=>$('#restoreInput').click());
 $('#restoreInput').addEventListener('change',e=>{if(e.target.files[0])restoreBackup(e.target.files[0]);e.target.value=''});
 $('#topMore').addEventListener('click',e=>{e.stopPropagation();const m=$('#contextMenu');m.replaceChildren();[['Export backup',exportBackup],['Restore backup',()=>$('#restoreInput').click()],['Refresh workspace',refresh]].forEach(([t,fn])=>{const b=$safe('button','',t);b.onclick=()=>{m.hidden=true;fn()};m.append(b)});m.hidden=false;const r=e.currentTarget.getBoundingClientRect();m.style.left=Math.max(8,r.right-180)+'px';m.style.top=(r.bottom+6)+'px'});
 $('#sort').addEventListener('change',renderFiles);$('#refresh').addEventListener('click',refresh);
 $('#search').addEventListener('input',()=>{view='all';currentFolder=null;render()});
 $$('[data-view]').forEach(b=>b.addEventListener('click',()=>switchView(b.dataset.view)));
 $$('.view-toggle').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
 $$$('.module').forEach(b=>b.addEventListener('click',()=>setModule(b.dataset.module)));
 $$$('.inspector-tab').forEach(tab=>tab.addEventListener('click',()=>{const x=byId(selected);if(x)renderInspector(x,tab.dataset.tab)}));
 const applyTheme=dark=>{document.documentElement.dataset.theme=dark?'dark':'light';localStorage.setItem('mci-theme',dark?'dark':'light');$('#themeBtn').setAttribute('aria-pressed',String(dark));$('#themeBtn').innerHTML=(dark?'☾':'☀')+' <span class="toggle"></span>'};$('#themeBtn').addEventListener('click',()=>applyTheme(document.documentElement.dataset.theme!=='dark'));

 const app=$('.app'),topActions=$('.top-actions');const isNarrow=()=>window.matchMedia('(max-width:1050px)').matches;
 // Rebuild the workspace controls as independent panel controls and draggable splitters.
 const grid=$('.workspace-grid');
 const oldPanelButtons=['sidebarToggle','folderToggle','previewToggle','folderBarToggle','previewBarToggle'];
 oldPanelButtons.forEach(id=>document.getElementById(id)?.remove());
 const panelState={sidebar:false,tree:false,preview:false};
 const addPanelButton=(id,label,glyph,parent,key)=>{const b=$safe('button','panel-toggle',glyph);b.type='button';b.id=id;b.title=label;b.setAttribute('aria-label',label);parent.append(b);b.onclick=()=>{if(isNarrow()&&(key==='sidebar'||key==='tree')){const cls=key==='sidebar'?'mobile-nav-open':'mobile-tree-open';const other=key==='sidebar'?'mobile-tree-open':'mobile-nav-open';app.classList.toggle(cls);app.classList.remove(other);b.setAttribute('aria-expanded',String(app.classList.contains(cls)));return}panelState[key]=!panelState[key];applyPanels()};return b};
 const navBtn=addPanelButton('sidebarToggle','Hide or show navigation','☰',topActions,'sidebar');
 const treeBtn=addPanelButton('folderToggle','Hide or show folder hierarchy','▤',$('.folder-panel-head'),'tree');
 const previewBtn=addPanelButton('previewToggle','Hide or show preview','◧',$('.inspector-top'),'preview');
 const treeQuick=addPanelButton('treeNavigator','Show or hide folder hierarchy','▤',$('.workspace-actions'),'tree');
 const previewQuick=addPanelButton('previewNavigator','Show or hide preview','◧',$('.workspace-actions'),'preview');
 function applyPanels(){
  app.classList.toggle('sidebar-hidden',panelState.sidebar);
  app.classList.toggle('tree-hidden',panelState.tree);
  app.classList.toggle('preview-hidden',panelState.preview);
  navBtn.textContent=panelState.sidebar?'☷':'☰';navBtn.title=panelState.sidebar?'Show navigation':'Hide navigation';
  treeBtn.textContent=panelState.tree?'▤':'▥';treeQuick.textContent=panelState.tree?'▤':'▥';treeBtn.title=treeQuick.title=panelState.tree?'Show folder hierarchy':'Hide folder hierarchy';
  previewBtn.textContent=panelState.preview?'◧':'◩';previewQuick.textContent=panelState.preview?'◧':'◩';previewBtn.title=previewQuick.title=panelState.preview?'Show preview':'Hide preview';
  Object.entries(panelState).forEach(([k,v])=>localStorage.setItem('mci-'+k+'-hidden',String(v)));
 }
 panelState.sidebar=localStorage.getItem('mci-sidebar-hidden')==='true';
 panelState.tree=localStorage.getItem('mci-tree-hidden')==='true';
 panelState.preview=localStorage.getItem('mci-preview-hidden')==='true';
 // Splitters are placed between the three work areas and support pointer dragging.
 const splitters=[];
 const sideSplit=makeSidebarSplitter();
 function makeSidebarSplitter(){const h=$safe('div','workspace-splitter splitter-sidebar');h.setAttribute('role','separator');h.setAttribute('aria-orientation','vertical');h.tabIndex=0;app.insertBefore(h,$('.main'));let sx=0,sw=0;h.addEventListener('pointerdown',e=>{sx=e.clientX;sw=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sidebar-width'))||290;h.setPointerCapture(e.pointerId);document.body.classList.add('resizing-panels')});h.addEventListener('pointermove',e=>{if(h.hasPointerCapture(e.pointerId))document.documentElement.style.setProperty('--sidebar-width',Math.max(190,Math.min(420,sw+e.clientX-sx))+'px')});const stop=()=>document.body.classList.remove('resizing-panels');h.addEventListener('pointerup',stop);h.addEventListener('pointercancel',stop);return h}
 const makeSplitter=(name,after)=>{const h=$safe('div','workspace-splitter '+name);h.setAttribute('role','separator');h.setAttribute('aria-orientation','vertical');h.tabIndex=0;grid.insertBefore(h,after);splitters.push(h);let startX=0,start=0;const key=name==='splitter-tree'?'--tree-width':name==='splitter-preview'?'--preview-width':'--sidebar-width';const read=()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue(key))||0;h.addEventListener('pointerdown',e=>{startX=e.clientX;start=read();h.setPointerCapture(e.pointerId);document.body.classList.add('resizing-panels')});h.addEventListener('pointermove',e=>{if(!h.hasPointerCapture(e.pointerId))return;const dx=e.clientX-startX;let value=name==='splitter-preview'?start-dx:start+dx;value=Math.max(name==='splitter-preview'?260:180,Math.min(name==='splitter-preview'?520:420,value));document.documentElement.style.setProperty(key,value+'px')});const stop=()=>document.body.classList.remove('resizing-panels');h.addEventListener('pointerup',stop);h.addEventListener('pointercancel',stop);h.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();const delta=e.key==='ArrowRight'?12:-12;let v=read()+(name==='splitter-preview'?-delta:delta);document.documentElement.style.setProperty(key,Math.max(180,Math.min(520,v))+'px')}});return h};
 // Reorder grid children: folder, splitter, browser, splitter, inspector.
 const folderPanel=$('.folder-panel'),browserPanel=$('.browser-panel'),inspectorPanel=$('.inspector');
 const s1=makeSplitter('splitter-tree',browserPanel),s2=makeSplitter('splitter-preview',inspectorPanel);
 grid.append(folderPanel,s1,browserPanel,s2,inspectorPanel);
 applyPanels();

 const profileMenu=$safe('div','profile-menu');profileMenu.hidden=true;
 [['Profile','View your workspace profile'],['Settings','Workspace preferences'],['Export backup','Download all workspace data']].forEach(([label,desc])=>{const b=$safe('button','profile-option');b.append($safe('strong','',label),$safe('small','',desc));b.onclick=()=>{profileMenu.hidden=true;if(label==='Export backup')exportBackup();else if(label==='Settings')setModule('settings');else toast('Local workspace profile · Account sign-in is not configured yet')};profileMenu.append(b)});
 document.body.append(profileMenu);
 const toggleProfile=e=>{e.stopPropagation();profileMenu.hidden=!profileMenu.hidden;const r=$('.avatar').getBoundingClientRect();profileMenu.style.top=(r.bottom+8)+'px';profileMenu.style.right=Math.max(8,innerWidth-r.right)+'px'};
 $('.avatar').addEventListener('click',toggleProfile);$('.chevron-button').addEventListener('click',toggleProfile);
 $('.notification').addEventListener('click',()=>toast('You are all caught up.'));
 $('#contextMenu').addEventListener('click',()=>$('#contextMenu').hidden=true);
 document.addEventListener('click',e=>{if(!e.target.closest('#contextMenu')&&!e.target.closest('.row-menu')&&!e.target.closest('#topMore'))$('#contextMenu').hidden=true;if(!e.target.closest('.new-wrap'))$('#newDropdown').hidden=true;if(!e.target.closest('.profile-menu')&&!e.target.closest('.avatar')&&!e.target.closest('.chevron-button'))profileMenu.hidden=true});
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#search').focus()}if(e.key==='Escape'){closeEditor();$('#contextMenu').hidden=true;$('#newDropdown').hidden=true;profileMenu.hidden=true;app.classList.remove('mobile-nav-open','mobile-tree-open')}});window.addEventListener('resize',()=>app.classList.remove('mobile-nav-open','mobile-tree-open'));
 const panel=$('.browser-panel');panel.addEventListener('dragover',e=>{e.preventDefault();panel.classList.add('dragover')});panel.addEventListener('dragleave',e=>{if(!panel.contains(e.relatedTarget))panel.classList.remove('dragover')});panel.addEventListener('drop',e=>{e.preventDefault();panel.classList.remove('dragover');uploadFiles(e.dataTransfer.files)});
 $('#fileRows').addEventListener('contextmenu',e=>{const tr=e.target.closest('tr');if(!tr)return;const x=visibleItems()[$$('#fileRows tr').indexOf(tr)];if(x)showMenu(x,e)});
 panel.addEventListener('contextmenu',e=>{if(e.target.closest('tr'))return;e.preventDefault();const m=$('#contextMenu');m.replaceChildren();[['New folder',()=>createFolder()],['New note',()=>openEditor()],['Upload files',()=>$('#upload').click()],['Export backup',exportBackup]].forEach(([t,fn])=>{const b=$safe('button','',t);b.onclick=()=>{m.hidden=true;fn()};m.append(b)});m.hidden=false;m.style.left=Math.min(e.clientX,innerWidth-190)+'px';m.style.top=Math.min(e.clientY,innerHeight-180)+'px'});
 applyTheme(localStorage.getItem('mci-theme')==='dark');
}
(async()=>{try{db=await openDB();items=await getAll();try{await remoteLoad();toast('GitHub workspace connected')}catch(e){console.warn('GitHub workspace unavailable; using local cache',e)}await migrateLegacy();if(!items.length)await seed();init();render();}catch(e){console.error('MCI startup failed',e);toast('Workspace could not start: '+e.message)}})();
})();