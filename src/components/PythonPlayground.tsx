import { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import { loadPyodide, type PyodideInterface } from 'pyodide';

const starter = `import math

# Change the function or parameters and run again.
values = [math.sin(x / 10) for x in range(10)]
for index, value in enumerate(values):
    print(index, round(value, 3))`;
let runtime: Promise<PyodideInterface> | undefined;
const getRuntime = () => runtime ??= loadPyodide();

export default function PythonPlayground() {
  const [code, setCode] = useState(starter);
  const [output, setOutput] = useState('Python runtime ready to initialize.');
  const [busy, setBusy] = useState(false);
  const [theme, setTheme] = useState<'vs-dark'|'light'>('vs-dark');
  useEffect(() => { const sync=()=>setTheme(document.documentElement.dataset.theme==='light'?'light':'vs-dark'); sync(); const observer=new MutationObserver(sync); observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']}); return ()=>observer.disconnect(); },[]);
  const run = async () => {
    setBusy(true); setOutput('Initializing Python runtime…');
    try {
      const pyodide = await getRuntime();
      pyodide.setStdout({ batched: (text) => setOutput(prev => prev === 'Initializing Python runtime…' ? text : `${prev}\n${text}`) });
      await pyodide.runPythonAsync(code);
      setOutput(prev => prev === 'Initializing Python runtime…' ? 'Executed successfully. No output was printed.' : prev);
    } catch (error) { setOutput(error instanceof Error ? error.message : 'Python execution failed.'); }
    finally { setBusy(false); }
  };
  return <div className="code-workbench">
    <div className="code-toolbar"><div className="file-tab"><span className="file-dot python-dot"/><b>experiment.py</b><i>Python · Pyodide</i></div><div className="code-actions"><span className="runtime-status"><i/> IN-BROWSER PYTHON</span><button className="run-code" disabled={busy} onClick={run}>{busy?'Starting…':'▶ Run Python'}</button></div></div>
    <div className="editor-frame"><Editor height="270px" language="python" theme={theme} value={code} onChange={v=>setCode(v??'')} options={{minimap:{enabled:false},fontSize:13,lineHeight:22,scrollBeyondLastLine:false,automaticLayout:true,padding:{top:18,bottom:14},fontFamily:'DM Mono, monospace',wordWrap:'on'}} /></div>
    <div className="console-pane"><div className="console-head"><span>⌁ &nbsp;PYTHON OUTPUT</span><button onClick={()=>setOutput('')}>CLEAR</button></div><div className="console-output"><pre className="console-line">{output || 'Console cleared.'}</pre></div></div>
    <style>{`.python-dot{background:#8bb9f5;box-shadow:0 0 9px #8bb9f5}.code-workbench{overflow:hidden;border:1px solid var(--line-strong);border-radius:13px;background:#0a111c;box-shadow:0 18px 55px rgba(0,0,0,.14)}.code-toolbar{height:48px;display:flex;align-items:center;justify-content:space-between;padding:0 14px;background:#111c2b;border-bottom:1px solid #25374b}.file-tab{display:flex;align-items:center;gap:8px;color:#d5e3f0;font:10px 'DM Mono'}.file-tab b{font-weight:500}.file-tab i{font-style:normal;color:#71859a;font-size:8px;margin-left:4px}.file-dot{width:7px;height:7px;border-radius:50%}.code-actions{display:flex;align-items:center;gap:14px}.runtime-status{font:7px 'DM Mono';letter-spacing:.1em;color:#7c91a7}.runtime-status i{display:inline-block;width:5px;height:5px;background:#59d5a5;border-radius:50%;margin-right:6px}.run-code{border:0;border-radius:6px;background:#78e0cc;color:#06201c;padding:8px 13px;font:700 9px 'DM Mono';cursor:pointer}.run-code:disabled{opacity:.6;cursor:wait}.editor-frame{background:#0b1220}.console-pane{border-top:1px solid #26374a;background:#080e18}.console-head{height:35px;padding:0 14px;display:flex;align-items:center;justify-content:space-between;color:#8ca3b8;font:8px 'DM Mono';letter-spacing:.12em}.console-head button{background:transparent;border:0;color:#8196a8;font:8px 'DM Mono';cursor:pointer}.console-output{min-height:75px;max-height:170px;overflow:auto;padding:4px 14px 14px}.console-line{white-space:pre-wrap;overflow-wrap:anywhere;margin:0;padding:5px 0;color:#c3d5e5;font:10px/1.6 'DM Mono'}`}</style>
  </div>;
}
