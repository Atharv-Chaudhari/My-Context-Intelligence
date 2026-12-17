import { useEffect, useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import Editor from '@monaco-editor/react';
import ts from 'typescript';

type Lang = 'javascript'|'typescript'|'html'|'css'|'python'|'java'|'cpp'|'c'|'go'|'rust'|'sql'|'bash';
type Log = { kind: 'system'|'log'|'error'|'warn'; text: string };
type WorkerMessage = Log | { kind: 'done'; text: string };
const examples: Record<Lang,string> = {
  javascript: `// JavaScript · runs in an isolated browser Worker\nconst values = [8, 3, 5, 1, 9];\nconsole.log("Original:", values);\nconsole.log("Sorted:", [...values].sort((a, b) => a - b));\nconsole.table(values.map((value, index) => ({ index, value })));`,
  typescript: `type Edge = { to: string; weight: number };\nconst graph: Record<string, Edge[]> = {\n  A: [{ to: "B", weight: 4 }, { to: "C", weight: 2 }],\n  B: [{ to: "D", weight: 5 }],\n  C: [{ to: "D", weight: 1 }],\n  D: [],\n};\nconsole.log(graph);`,
  html: `<!doctype html>\n<html><head><style>body{font:16px system-ui;padding:24px;background:#101c2c;color:#e6f1ff}button{padding:10px 14px;border:0;border-radius:8px;background:#79dfc9}</style></head>\n<body><h1>Hello from MCI</h1><p>Edit HTML and CSS, then refresh the preview.</p><button onclick="document.querySelector('p').textContent='The preview is interactive.'">Try me</button></body></html>`,
  css: `/* CSS preview is applied to the sample HTML document. */\nbody { font-family: system-ui; background: #101c2c; color: #e6f1ff; padding: 24px; }\nh1 { color: #79dfc9; letter-spacing: -0.04em; }\n.card { border: 1px solid #42617d; border-radius: 14px; padding: 18px; }`,
  python: `# Use the dedicated Python / Pyodide notebook below.\nfrom collections import Counter\nprint(Counter("computer science"))`,
  java: `public class Main {\n  public static void main(String[] args) {\n    int[] values = {8, 3, 5, 1, 9};\n    for (int value : values) {\n      System.out.println(value);\n    }\n  }\n}`,
  cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nint main() {\n  std::vector<int> values{8, 3, 5, 1, 9};\n  std::sort(values.begin(), values.end());\n  for (int value : values) std::cout << value << " ";\n}`,
  c: `#include <stdio.h>\nint main(void) {\n  int values[] = {8, 3, 5, 1, 9};\n  for (int i = 0; i < 5; i++) printf("%d\\n", values[i]);\n  return 0;\n}`,
  go: `package main\nimport "fmt"\nfunc main() {\n  values := []int{8, 3, 5, 1, 9}\n  fmt.Println(values)\n}`,
  rust: `fn main() {\n    let values = vec![8, 3, 5, 1, 9];\n    println!("{:?}", values);\n}`,
  sql: `-- SQL example (editor mode; connect a database engine to execute)\nWITH scores(name, score) AS (\n  VALUES ('Ada', 98), ('Grace', 95), ('Edsger', 91)\n)\nSELECT name, score FROM scores ORDER BY score DESC;`,
  bash: `#!/usr/bin/env bash\nfor item in algorithms systems intelligence; do\n  echo "Explore: $item"\ndone`,
};
const labels: Record<Lang,string> = {javascript:'JavaScript',typescript:'TypeScript',html:'HTML',css:'CSS',python:'Python',java:'Java',cpp:'C++',c:'C',go:'Go',rust:'Rust',sql:'SQL',bash:'Bash'};
const monacoLanguage: Record<Lang,string> = {javascript:'javascript',typescript:'typescript',html:'html',css:'css',python:'python',java:'java',cpp:'cpp',c:'c',go:'go',rust:'rust',sql:'sql',bash:'shell'};

function runJavaScript(source: string, setLogs: Dispatch<SetStateAction<Log[]>>, setRunning: Dispatch<SetStateAction<boolean>>)  {
  setRunning(true); setLogs([{kind:'system',text:'Executing in an isolated browser Worker…'}]);
  const workerSource = `const clean=v=>{try{return typeof v==='string'?v:JSON.stringify(v,null,2)}catch{return String(v)}};const send=(kind,args)=>postMessage({kind,text:args.map(clean).join(' ')});const console={log:(...a)=>send('log',a),info:(...a)=>send('log',a),warn:(...a)=>send('warn',a),error:(...a)=>send('error',a),table:v=>send('log',[v])};try{new Function('console','"use strict";\\n'+${JSON.stringify(source)})(console);postMessage({kind:'done',text:'Execution complete.'})}catch(e){postMessage({kind:'error',text:e?.stack||String(e)})}`;
  const url=URL.createObjectURL(new Blob([workerSource],{type:'text/javascript'})); const worker=new Worker(url); let finished=false;
  const finish=()=>{if(finished)return;finished=true;worker.terminate();URL.revokeObjectURL(url);setRunning(false)};
  const timeout=window.setTimeout(()=>{finish();setLogs(prev=>[...prev,{kind:'error',text:'Stopped after 5 seconds (execution time limit).'}])},5000);
  worker.onmessage=(event:MessageEvent<WorkerMessage>)=>{
    const message=event.data;
    if(message.kind==='done'){
      window.clearTimeout(timeout);
      const completion:Log={kind:'system',text:message.text};
      setLogs(prev=>[...prev.filter(item=>item.kind!=='system'),completion]);
      finish();
      return;
    }
    const log:Log={kind:message.kind,text:message.text};
    setLogs(prev=>[...prev.filter(item=>item.text!=='Executing in an isolated browser Worker…'),log]);
  };
  worker.onerror=(event)=>{window.clearTimeout(timeout);setLogs([{kind:'error',text:event.message}]);finish()};
}

type PlaygroundProps={initialLanguage?:Lang;initialCode?:string};
export default function CodePlayground({initialLanguage='javascript',initialCode}:PlaygroundProps) {
  const [language,setLanguage]=useState<Lang>(initialLanguage);
  const [code,setCode]=useState(initialCode??examples[initialLanguage]);
  const [logs,setLogs]=useState<Log[]>([{kind:'system',text:'Choose a language. JavaScript and TypeScript run locally; HTML/CSS render in a sandboxed preview.'}]);
  const [running,setRunning]=useState(false);
  const [theme,setTheme]=useState<'vs-dark'|'light'>('vs-dark');
  const [previewKey,setPreviewKey]=useState(0);
  const [pistonUrl,setPistonUrl]=useState('');
  const [endpointOpen,setEndpointOpen]=useState(false);
  const [stdin,setStdin]=useState('');
  useEffect(()=>{const sync=()=>setTheme(document.documentElement.dataset.theme==='light'?'light':'vs-dark');sync();const observer=new MutationObserver(sync);observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});return()=>observer.disconnect()},[]);
  const choose=(next:Lang)=>{setLanguage(next);setCode(examples[next]);setLogs([{kind:'system',text:`${labels[next]} editor loaded.`}]);};
  const previewDoc=useMemo(()=>language==='html'?code: language==='css'?`<!doctype html><html><head><style>${code}</style></head><body><h1>MCI CSS Preview</h1><div class="card"><p>Change the CSS in the editor to style this preview.</p><button>Example control</button></div></body></html>`:'',[language,code]);
  const run=async()=>{
    if(running)return;
    if(language==='javascript'){runJavaScript(code,setLogs,setRunning);return;}
    if(language==='typescript'){
      try { const js=ts.transpile(code,{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.None}); runJavaScript(js,setLogs,setRunning); }
      catch(error){setLogs([{kind:'error',text:error instanceof Error?error.message:String(error)}])} return;
    }
    if(language==='html'||language==='css'){setPreviewKey(v=>v+1);setLogs([{kind:'system',text:'Preview refreshed in a sandboxed iframe. Treat preview code as untrusted and avoid embedding secrets.'}]);return;}
    if(language==='python'){setLogs([{kind:'system',text:'Use the dedicated Python / Pyodide notebook below. It shares the browser Python runtime.'}]);return;}
    if(!pistonUrl.trim()){setLogs([{kind:'error',text:'This language needs a compiler sandbox. Configure a self-hosted Piston API endpoint above; MCI does not send code to an untrusted public compiler.'}]);return;}
    setRunning(true);setLogs([{kind:'system',text:`Submitting ${labels[language]} to your configured Piston instance…`}]);
    try{
      const base=pistonUrl.trim().replace(/\/$/,'');
      const runtimeResponse=await fetch(`${base}/api/v2/runtimes`);
      if(!runtimeResponse.ok)throw new Error(`Runtime lookup failed (${runtimeResponse.status}). Check the endpoint and CORS settings.`);
      const runtimes=await runtimeResponse.json() as Array<{language:string;version:string;aliases?:string[]}>;
      const aliases:Record<string,string[]>={java:['java'],cpp:['c++','cpp'],c:['c'],go:['go'],rust:['rust'],sql:['sqlite','sql'],bash:['bash','sh']};
      const runtime=runtimes.find(r=>[r.language,...(r.aliases??[])].some(a=>(aliases[language]??[language]).includes(a.toLowerCase())));
      if(!runtime)throw new Error(`${labels[language]} is not installed on this Piston instance.`);
      const filename:Record<string,string>={java:'Main.java',cpp:'main.cpp',c:'main.c',go:'main.go',rust:'main.rs',sql:'main.sql',bash:'main.sh'};
      const response=await fetch(`${base}/api/v2/execute`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({language:runtime.language,version:runtime.version,files:[{name:filename[language]??'main.txt',content:code}],stdin,run_timeout:5000,compile_timeout:10000})});
      const result=await response.json();if(!response.ok)throw new Error(result.message??`Execution failed (${response.status})`);
      const output=[result.compile?.output,result.run?.output].filter(Boolean).join('\n').trim()||'Execution completed with no output.';
      setLogs([{kind:result.run?.code===0?'system':'error',text:output}]);
    }catch(error){setLogs([{kind:'error',text:error instanceof Error?error.message:String(error)}]);}
    finally{setRunning(false)}
  };
  return <div className="code-workbench">
    <div className="multi-code-top"><div className="file-tab"><span className="file-dot"/><b>scratchpad</b><i>Monaco · language workbench</i></div><div className="multi-code-actions"><button className="endpoint-toggle" onClick={()=>setEndpointOpen(v=>!v)}>Compiler endpoint ⚙</button><button className="run-code" disabled={running} onClick={run}>{running?'Running…':language==='html'||language==='css'?'↻ Refresh preview':'▶ Run'}</button></div></div>
    <div className="language-strip" role="group" aria-label="Programming language">{(['javascript','typescript','python','html','css','java','cpp','c','go','rust','sql','bash'] as Lang[]).map(lang=><button key={lang} className={language===lang?'active':''} onClick={()=>choose(lang)}>{labels[lang]}</button>)}</div>
    {endpointOpen&&<div className="endpoint-panel"><label>Self-hosted Piston API base URL<input value={pistonUrl} onChange={e=>setPistonUrl(e.target.value)} placeholder="https://your-piston.example.com" /></label><p>Only used for Java, C, C++, Go, Rust, SQL and Bash. Your code is sent to this endpoint. Do not use an endpoint you do not trust. The endpoint setting stays in this page until you refresh.</p><label>Standard input<textarea value={stdin} onChange={e=>setStdin(e.target.value)} placeholder="Optional stdin passed to the program" /></label></div>}
    <div className="editor-frame"><Editor height="350px" language={monacoLanguage[language]} theme={theme} value={code} onChange={v=>setCode(v??'')} options={{minimap:{enabled:false},fontSize:13,lineHeight:22,scrollBeyondLastLine:false,automaticLayout:true,padding:{top:18,bottom:14},fontFamily:'DM Mono, monospace',roundedSelection:true,renderLineHighlight:'gutter',smoothScrolling:true,wordWrap:'on'}} /></div>
    {(language==='html'||language==='css')&&<div className="preview-wrap"><div className="console-head"><span>LIVE HTML PREVIEW · SANDBOXED</span></div><iframe key={previewKey} title="HTML and CSS preview" sandbox="allow-scripts" srcDoc={previewDoc} /></div>}
    <div className="console-pane"><div className="console-head"><span>⌁ OUTPUT CONSOLE</span><button onClick={()=>setLogs([])}>CLEAR</button></div><div className="console-output">{logs.length===0?<span className="console-muted">Console cleared.</span>:logs.map((log,i)=><pre className={`console-line ${log.kind}`} key={i}><i>{log.kind==='system'?'›':log.kind==='error'?'!':'↳'}</i>{log.text}</pre>)}</div></div>
    <div className="workbench-note">JavaScript and TypeScript execute in a time-limited browser Worker (thread isolation, not a security sandbox). HTML/CSS use a sandboxed preview. Python runs in the dedicated Pyodide notebook. Compiled languages require your own trusted Piston sandbox endpoint.</div>
    <style>{`.multi-code-top{min-height:48px;display:flex;align-items:center;justify-content:space-between;padding:0 14px;gap:12px;background:#111c2b;border-bottom:1px solid #25374b}.multi-code-actions{display:flex;gap:8px;align-items:center}.endpoint-toggle{background:transparent;border:1px solid #40536a;color:#a8bed1;border-radius:6px;padding:7px 10px;font:9px 'DM Mono';cursor:pointer}.language-strip{display:flex;gap:4px;overflow-x:auto;padding:8px;background:#0d1725;border-bottom:1px solid #25374b}.language-strip button{flex:0 0 auto;border:1px solid transparent;background:transparent;color:#9aadc0;padding:7px 10px;border-radius:6px;font:9px 'DM Mono';cursor:pointer}.language-strip button.active{background:#203c4b;color:#86e5d0;border-color:#3b786f}.endpoint-panel{padding:14px;background:#101e2d;border-bottom:1px solid #293b50;display:grid;gap:10px}.endpoint-panel label{display:grid;gap:6px;color:#b8cadb;font:10px 'DM Mono'}.endpoint-panel input,.endpoint-panel textarea{background:#071321;color:#e0edf7;border:1px solid #3b536b;border-radius:6px;padding:9px;font:11px 'DM Mono';width:100%}.endpoint-panel textarea{min-height:55px}.endpoint-panel p{margin:0;color:#91a7bb;font:9px/1.6 'DM Mono'}.preview-wrap{background:#0b1421;border-top:1px solid #26374a}.preview-wrap iframe{display:block;width:100%;height:260px;border:0;background:#fff}.workbench-note{padding:10px 14px;color:#8296aa;background:#0c1623;font:9px/1.6 'DM Mono';border-top:1px solid #1b2c3f}.console-line{white-space:pre-wrap;overflow-wrap:anywhere;margin:0;padding:5px 0;color:#c3d5e5;font:10px/1.6 'DM Mono'}.console-line i{font-style:normal;color:#62d6bc;margin-right:9px}.console-line.error{color:#ff9c9c}.console-line.warn{color:#f5c87b}.console-line.system{color:#a8c3d5}.console-muted{color:#8296aa;font:9px 'DM Mono'}@media(max-width:640px){.multi-code-top{padding:10px;align-items:flex-start;flex-direction:column}.multi-code-actions{width:100%;justify-content:flex-end}.file-tab{flex-wrap:wrap}}`}</style>
  </div>;
}
