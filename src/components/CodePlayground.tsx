import { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';

const starter = `// MCI · JavaScript workbench
const learning = [
  { topic: "Agentic AI", depth: 92 },
  { topic: "Machine Learning", depth: 84 },
  { topic: "Data Systems", depth: 78 },
];

const total = learning.reduce((sum, item) => sum + item.depth, 0);
console.table(learning);
console.log("Average exploration depth:", (total / learning.length).toFixed(1));

// Change the values and run again.`;

type Log = { kind: string; text: string };
export default function CodePlayground() {
  const [code, setCode] = useState(starter);
  const [logs, setLogs] = useState<Log[]>([{ kind: 'system', text: 'Runtime ready. Your code executes in a dedicated browser worker.' }]);
  const [running, setRunning] = useState(false);
  const [theme, setTheme] = useState<'vs-dark'|'light'>('vs-dark');
  useEffect(() => {
    const sync = () => setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'vs-dark');
    sync(); const observer = new MutationObserver(sync); observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    return () => observer.disconnect();
  }, []);
  const run = () => {
    if (running) return;
    setRunning(true); setLogs([{kind:'system',text:'Executing…'}]);
    const source = `
      const clean = (v) => { try { return typeof v === 'string' ? v : JSON.stringify(v, null, 2); } catch { return String(v); } };
      const send = (kind, args) => postMessage({kind, text: args.map(clean).join(' ') });
      const console = { log: (...a) => send('log',a), info: (...a) => send('info',a), warn: (...a) => send('warn',a), error: (...a) => send('error',a), table: (v) => send('table',[v]) };
      try { const execute = new Function('console', '"use strict";\\n' + ${JSON.stringify(code)}); execute(console); postMessage({kind:'done',text:'Execution complete.'}); }
      catch (error) { postMessage({kind:'error',text:error && error.stack ? error.stack : String(error)}); }
    `;
    const blob = new Blob([source], {type:'text/javascript'}); const url = URL.createObjectURL(blob); const worker = new Worker(url);
    const timeout = window.setTimeout(() => { worker.terminate(); URL.revokeObjectURL(url); setLogs(prev=>[...prev,{kind:'error',text:'Execution stopped after 5 seconds.'}]); setRunning(false); },5000);
    worker.onmessage = (event: MessageEvent<Log>) => { if(event.data.kind==='done'){ window.clearTimeout(timeout); worker.terminate(); URL.revokeObjectURL(url); setRunning(false); setLogs(prev=>[...prev,{kind:'system',text:event.data.text}]); } else setLogs(prev=>[...prev.filter(x=>x.text!=='Executing…'),event.data]); };
    worker.onerror = (event) => { window.clearTimeout(timeout); worker.terminate(); URL.revokeObjectURL(url); setRunning(false); setLogs(prev=>[...prev,{kind:'error',text:event.message}]); };
  };
  return <div className="code-workbench">
    <div className="code-toolbar"><div className="file-tab"><span className="file-dot"/> <b>experiment.js</b><i>JavaScript</i></div><div className="code-actions"><span className="runtime-status"><i/> BROWSER WORKER</span><button className="run-code" onClick={run} disabled={running}>{running?'Running…':'▶ Run code'}</button></div></div>
    <div className="editor-frame"><Editor height="330px" language="javascript" theme={theme} value={code} onChange={v=>setCode(v??'')} options={{minimap:{enabled:false},fontSize:13,lineHeight:22,scrollBeyondLastLine:false,automaticLayout:true,padding:{top:18,bottom:14},fontFamily:'DM Mono, monospace',roundedSelection:true,renderLineHighlight:'gutter',smoothScrolling:true,wordWrap:'on'}} /></div>
    <div className="console-pane"><div className="console-head"><span>⌁ &nbsp;OUTPUT CONSOLE</span><button onClick={()=>setLogs([])}>CLEAR</button></div><div className="console-output">{logs.length===0?<span className="console-muted">Console cleared. Run your experiment to see output.</span>:logs.map((log,i)=><pre className={`console-line ${log.kind}`} key={i}><i>{log.kind==='system'?'›':log.kind==='error'?'!':'↳'}</i>{log.text}</pre>)}</div></div>
    <style>{`
      .code-workbench{overflow:hidden;border:1px solid var(--line-strong);border-radius:13px;background:#0a111c;box-shadow:0 18px 55px rgba(0,0,0,.14)}.code-toolbar{height:48px;display:flex;align-items:center;justify-content:space-between;padding:0 14px;background:#111c2b;border-bottom:1px solid #25374b}.file-tab{display:flex;align-items:center;gap:8px;color:#d5e3f0;font:10px 'DM Mono'}.file-tab b{font-weight:500}.file-tab i{font-style:normal;color:#71859a;font-size:8px;margin-left:4px}.file-dot{width:7px;height:7px;border-radius:50%;background:#75d9c4;box-shadow:0 0 9px #75d9c4}.code-actions{display:flex;align-items:center;gap:14px}.runtime-status{font:7px 'DM Mono';letter-spacing:.1em;color:#7c91a7}.runtime-status i{display:inline-block;width:5px;height:5px;background:#59d5a5;border-radius:50%;margin-right:6px}.run-code{border:0;border-radius:6px;background:#78e0cc;color:#06201c;padding:8px 13px;font:700 9px 'DM Mono';cursor:pointer}.run-code:disabled{opacity:.6;cursor:wait}.editor-frame{background:#0b1220}.console-pane{border-top:1px solid #26374a;background:#080e18}.console-head{height:35px;padding:0 14px;display:flex;align-items:center;justify-content:space-between;color:#8ca3b8;font:8px 'DM Mono';letter-spacing:.12em}.console-head button{background:transparent;border:0;color:#8196a8;font:8px 'DM Mono';cursor:pointer}.console-output{min-height:75px;max-height:170px;overflow:auto;padding:4px 14px 14px}.console-line{white-space:pre-wrap;overflow-wrap:anywhere;margin:0;padding:5px 0;color:#c3d5e5;font:10px/1.6 'DM Mono'}.console-line i{font-style:normal;color:#62d6bc;margin-right:9px}.console-line.error{color:#ff9c9c}.console-line.error i{color:#ff7979}.console-line.warn{color:#f5c87b}.console-line.info{color:#93c7ff}.console-line.system{color:#8097aa}.console-muted{color:#667e94;font:9px 'DM Mono'}
    `}</style>
  </div>;
}
