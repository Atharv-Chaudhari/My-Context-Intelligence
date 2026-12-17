import { useEffect, useRef, useState } from 'react';
import Editor from '@monaco-editor/react';

type WorkerEvent = { type: 'status'|'ready'|'stdout'|'stderr'|'complete'|'error'; message?: string; text?: string; version?: string };
const starter = `# Python 3 · runs locally in WebAssembly through Pyodide
from collections import Counter
import math

samples = [math.sin(x / 5) for x in range(10)]
print("MCI Python runtime is alive")
print("Mean:", round(sum(samples) / len(samples), 4))
print("Word counts:", Counter("computer science"))`;

export default function PythonPlayground() {
  const [code,setCode] = useState(starter);
  const [output,setOutput] = useState('Ready. Press Run Python to initialize the WebAssembly runtime.');
  const [status,setStatus] = useState<'idle'|'loading'|'ready'|'error'>('idle');
  const [busy,setBusy] = useState(false);
  const [theme,setTheme] = useState<'vs-dark'|'light'>('vs-dark');
  const workerRef = useRef<Worker|null>(null);
  const outputRef = useRef('');
  const timeoutRef = useRef<number|undefined>(undefined);
  useEffect(()=>{
    const sync=()=>setTheme(document.documentElement.dataset.theme==='light'?'light':'vs-dark'); sync();
    const observer=new MutationObserver(sync); observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    return ()=>{observer.disconnect(); if(timeoutRef.current) window.clearTimeout(timeoutRef.current); workerRef.current?.terminate();};
  },[]);
  const append=(line:string)=>{outputRef.current += `${line}\n`;setOutput(outputRef.current.trimEnd());};
  const run=()=>{
    if(busy)return;
    if(!workerRef.current){
      try {
        const worker=new Worker('/workers/pyodide.worker.js'); workerRef.current=worker;
        worker.onmessage=(event:MessageEvent<WorkerEvent>)=>{
          const data=event.data;
          if(data.type==='status'){setStatus('loading'); if(data.message)append(data.message);}
          if(data.type==='ready'){setStatus('ready'); append(`Python ${data.version} ready.`);}
          if(data.type==='stdout')append(data.text??'');
          if(data.type==='stderr')append(data.text??'');
          if(data.type==='complete'){setBusy(false);setStatus('ready');if(timeoutRef.current)window.clearTimeout(timeoutRef.current);append('✓ Execution completed.');}
          if(data.type==='error'){setBusy(false);setStatus('error');if(timeoutRef.current)window.clearTimeout(timeoutRef.current);append(data.message??'Python execution failed.');}
        };
        worker.onerror=(event)=>{setBusy(false);setStatus('error');append(`Worker error: ${event.message}`);worker.terminate();workerRef.current=null;};
      } catch(error){setStatus('error');append(error instanceof Error?error.message:String(error));return;}
    }
    outputRef.current='';setOutput('');setBusy(true);setStatus('loading');
    workerRef.current.postMessage({type:'run',code});
    timeoutRef.current=window.setTimeout(()=>{workerRef.current?.terminate();workerRef.current=null;setBusy(false);setStatus('error');append('Execution stopped after 20 seconds. Run again to restart the Python worker.');},20000);
  };
  const reset=()=>{workerRef.current?.terminate();workerRef.current=null;setBusy(false);setStatus('idle');setOutput('Python worker restarted. The next run will initialize the runtime again.');outputRef.current='';};
  return <section className="code-workbench python-lab">
    <div className="code-toolbar"><div className="file-tab"><span className="file-dot python-dot"/><b>main.py</b><i>Python 3 · Pyodide 0.27.5 · WebAssembly worker</i></div><div className="code-actions"><span className={`runtime-status ${status}`}><i/>{status==='ready'?'RUNTIME READY':status==='loading'?'STARTING / RUNNING':status==='error'?'RUNTIME ERROR':'RUNTIME IDLE'}</span><button className="endpoint-toggle" onClick={reset} disabled={busy}>RESTART</button><button className="run-code" onClick={run} disabled={busy}>{busy?'Running…':'▶ Run Python'}</button></div></div>
    <Editor height="360px" language="python" theme={theme} value={code} onChange={v=>setCode(v??'')} options={{minimap:{enabled:false},fontSize:13,lineHeight:22,automaticLayout:true,padding:{top:18,bottom:14},fontFamily:'DM Mono, monospace',wordWrap:'on',scrollBeyondLastLine:false}} />
    <div className="console-pane"><div className="console-head"><span>PYTHON CONSOLE · STDOUT / STDERR</span><button onClick={()=>{outputRef.current='';setOutput('Console cleared.')}}>CLEAR</button></div><div className="console-output"><pre className="console-line">{output||'No output yet.'}</pre></div></div>
    <div className="python-runtime-note">Code executes in a dedicated browser Worker using Pyodide WebAssembly. The first run downloads the runtime from jsDelivr and needs an internet connection. No execution server receives your code. A 20-second watchdog restarts runaway executions.</div>
    <style>{`.python-dot{background:#8bb9f5;box-shadow:0 0 9px #8bb9f5}.python-lab{overflow:hidden;border:1px solid var(--line-strong);border-radius:13px;background:#0a111c;box-shadow:0 18px 55px rgba(0,0,0,.14)}.python-lab .code-toolbar{min-height:54px;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 14px;background:#111c2b;border-bottom:1px solid #25374b}.python-lab .file-tab,.python-lab .code-actions{display:flex;align-items:center;gap:9px;flex-wrap:wrap}.python-lab .file-tab{color:#d5e3f0;font:10px 'DM Mono'}.python-lab .file-tab i{font-style:normal;color:#91a5ba;font-size:9px}.python-lab .runtime-status{font:8px 'DM Mono';letter-spacing:.08em;color:#91a5ba}.python-lab .runtime-status i{display:inline-block;width:6px;height:6px;background:#8293a6;border-radius:50%;margin-right:6px}.python-lab .runtime-status.ready i{background:#59d5a5}.python-lab .runtime-status.loading i{background:#ffc66e}.python-lab .runtime-status.error i{background:#ff7979}.python-lab .run-code{border:0;border-radius:6px;background:#78e0cc;color:#06201c;padding:8px 13px;font:700 9px 'DM Mono';cursor:pointer}.python-lab button:disabled{opacity:.55;cursor:wait}.python-lab .endpoint-toggle{border:1px solid #40536a;background:transparent;color:#a8bed1;border-radius:6px;padding:7px 10px;font:9px 'DM Mono'}.python-lab .console-pane{border-top:1px solid #26374a;background:#080e18}.python-lab .console-head{height:35px;padding:0 14px;display:flex;align-items:center;justify-content:space-between;color:#8ca3b8;font:8px 'DM Mono';letter-spacing:.12em}.python-lab .console-head button{background:transparent;border:0;color:#8196a8;font:8px 'DM Mono'}.python-lab .console-output{min-height:90px;max-height:240px;overflow:auto;padding:4px 14px 14px}.python-lab .console-line{white-space:pre-wrap;overflow-wrap:anywhere;margin:0;color:#c3d5e5;font:10px/1.7 'DM Mono'}.python-lab .python-runtime-note{padding:10px 14px;color:#8296aa;background:#0c1623;font:9px/1.6 'DM Mono';border-top:1px solid #1b2c3f}@media(max-width:640px){.python-lab .code-toolbar{align-items:flex-start;flex-direction:column}.python-lab .code-actions{width:100%;justify-content:space-between}}`}</style>
  </section>;
}
