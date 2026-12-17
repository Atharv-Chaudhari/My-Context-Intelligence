import { useEffect, useRef } from 'react';
import mermaid from 'mermaid';
export default function MermaidDiagram({ chart }: { chart: string }) {
  const host=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    let cancelled=false;
    const render=async()=>{const light=document.documentElement.dataset.theme==='light';mermaid.initialize({startOnLoad:false,theme:light?'default':'dark',securityLevel:'strict',fontFamily:'DM Mono, monospace'});try{const {svg}=await mermaid.render(`mci-diagram-${Math.random().toString(36).slice(2)}`,chart);if(!cancelled&&host.current)host.current.innerHTML=svg;}catch{if(host.current)host.current.textContent='Diagram could not be rendered.';}};
    render();const observer=new MutationObserver(()=>render());observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});return()=>{cancelled=true;observer.disconnect();};
  },[chart]);
  return <div ref={host} className="diagram-workbench" />;
}
