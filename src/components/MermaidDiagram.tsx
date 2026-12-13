import { useEffect, useRef } from "react";
import mermaid from "mermaid";

export default function MermaidDiagram({ chart }: { chart: string }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let cancelled = false;
    mermaid.initialize({ startOnLoad: false, theme: "dark", securityLevel: "strict" });
    mermaid.render(`diagram-${Math.random().toString(36).slice(2)}`, chart).then(({ svg }) => {
      if (!cancelled && host.current) host.current.innerHTML = svg;
    }).catch(() => { if (host.current) host.current.textContent = "Diagram could not be rendered."; });
    return () => { cancelled = true; };
  }, [chart]);
  return <div ref={host} className="overflow-x-auto rounded-xl border border-slate-700 bg-slate-950/70 p-4" />;
}