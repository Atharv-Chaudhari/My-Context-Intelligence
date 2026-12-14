import { useState } from "react";
import Editor from "@monaco-editor/react";

const starter = `// A tiny interactive starting point\nconst topics = ["Machine Learning", "Agentic AI", "Data Engineering"];\n\nconsole.log("My Context Intelligence is ready!");\ntopics.forEach((topic, index) => {\n  console.log(index + 1, topic);\n});`;

export default function CodePlayground() {
  const [code, setCode] = useState(starter);
  const [output, setOutput] = useState("Run the JavaScript example to see output.");
  const run = () => {
    // Demo-only JS runner. Do not use eval for untrusted/user-submitted code.
    // Replace with a sandboxed worker/runtime before accepting arbitrary code.
    try {
      const logs: string[] = [];
      const safeConsole = { log: (...args: unknown[]) => logs.push(args.map(String).join(" ")) };
      const fn = new Function("console", `"use strict";\n${code}`);
      fn(safeConsole);
      setOutput(logs.join("\n") || "Executed successfully (no console output).");
    } catch (error) {
      setOutput(error instanceof Error ? error.message : "Execution failed.");
    }
  };
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-700 bg-[#080d18]">
      <div className="flex items-center justify-between border-b border-slate-700 px-4 py-3">
        <span className="font-mono text-xs text-slate-400">playground.js</span>
        <button onClick={run} className="rounded-full bg-sky-300 px-4 py-1.5 text-xs font-bold text-slate-950 hover:bg-sky-200">Run example ▶</button>
      </div>
      <Editor height="300px" language="javascript" theme="vs-dark" value={code} onChange={(value) => setCode(value ?? "")} options={{ minimap:{enabled:false}, fontSize:13, scrollBeyondLastLine:false, automaticLayout:true, padding:{top:14} }} />
      <div className="border-t border-slate-700 p-4">
        <div className="mb-2 font-mono text-[10px] uppercase tracking-widest text-slate-500">Console output</div>
        <pre className="min-h-12 whitespace-pre-wrap font-mono text-xs leading-6 text-emerald-300">{output}</pre>
      </div>
    </div>
  );
}