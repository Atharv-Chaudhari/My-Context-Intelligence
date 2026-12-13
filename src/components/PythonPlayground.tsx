import { useState } from "react";
import Editor from "@monaco-editor/react";
import { loadPyodide, type PyodideInterface } from "pyodide";

const starter = `import math\n\nvalues = [math.sin(x / 10) for x in range(10)]\nfor index, value in enumerate(values):\n    print(index, round(value, 3))`;

export default function PythonPlayground() {
  const [code, setCode] = useState(starter);
  const [output, setOutput] = useState("Python runs locally in your browser using Pyodide.");
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    setOutput("Starting Python runtime…");
    try {
      const pyodide: PyodideInterface = await loadPyodide();
      const result = await pyodide.runPythonAsync(
        `import sys, io\n_capture = io.StringIO()\n_sys_stdout = sys.stdout\nsys.stdout = _capture\ntry:\n${code.split("\n").map(line => "    "+line).join("\n")}\nfinally:\n    sys.stdout = _sys_stdout\n_capture.getvalue()`
      );
      setOutput(String(result || "Executed successfully (no printed output)."));
    } catch (error) {
      setOutput(error instanceof Error ? error.message : "Python execution failed.");
    } finally {
      setBusy(false);
    }
  };
  return <div className="overflow-hidden rounded-2xl border border-slate-700 bg-[#080d18]">
    <div className="flex items-center justify-between border-b border-slate-700 px-4 py-3">
      <span className="font-mono text-xs text-slate-400">python-notebook.py · Pyodide</span>
      <button disabled={busy} onClick={run} className="rounded-full bg-sky-300 px-4 py-1.5 text-xs font-bold text-slate-950 disabled:opacity-50">{busy ? "Running…" : "Run Python ▶"}</button>
    </div>
    <Editor height="260px" language="python" theme="vs-dark" value={code} onChange={v=>setCode(v??"")} options={{minimap:{enabled:false},fontSize:13,scrollBeyondLastLine:false,automaticLayout:true,padding:{top:14}}}/>
    <div className="border-t border-slate-700 p-4">
      <div className="mb-2 font-mono text-[10px] uppercase tracking-widest text-slate-500">Output</div>
      <pre className="min-h-12 whitespace-pre-wrap font-mono text-xs leading-6 text-emerald-300">{output}</pre>
    </div>
  </div>;
}