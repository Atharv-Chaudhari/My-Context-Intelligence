import ReactECharts from "echarts-for-react";
import { useMemo, useState } from "react";

type Props = { title?: string };

export default function LiveChart({ title = "Live function explorer" }: Props) {
  const [amplitude, setAmplitude] = useState(1);
  const [frequency, setFrequency] = useState(1);
  const [phase, setPhase] = useState(0);
  const option = useMemo(() => {
    const data = Array.from({ length: 241 }, (_, i) => {
      const x = -12 + i * 0.1;
      return [Number(x.toFixed(2)), Number((amplitude * Math.sin(frequency * x + phase)).toFixed(4))];
    });
    return {
      backgroundColor: "transparent",
      animationDuration: 250,
      tooltip: { trigger: "axis", backgroundColor: "#101a2b", borderColor: "#334155", textStyle: { color: "#e2e8f0" } },
      grid: { left: 42, right: 18, top: 25, bottom: 38 },
      xAxis: { type: "value", name: "x", nameTextStyle: { color: "#94a3b8" }, axisLabel: { color: "#94a3b8" }, splitLine: { lineStyle: { color: "#1e293b" } } },
      yAxis: { type: "value", min: -3, max: 3, axisLabel: { color: "#94a3b8" }, splitLine: { lineStyle: { color: "#1e293b" } } },
      series: [{ type: "line", data, showSymbol: false, smooth: true, lineStyle: { width: 3, color: "#7dd3fc" }, areaStyle: { opacity: 0.08, color: "#38bdf8" } }]
    };
  }, [amplitude, frequency, phase]);
  return <section className="rounded-2xl border border-slate-700 bg-[#080d18] p-4">
    <div className="mb-2 font-semibold text-slate-200">{title}</div>
    <ReactECharts option={option} style={{ height: 310, width: "100%" }} notMerge lazyUpdate />
    <div className="grid gap-4 sm:grid-cols-3">
      <label className="text-xs text-slate-400">Amplitude: {amplitude.toFixed(1)}<input className="mt-2 w-full accent-sky-300" type="range" min="0.2" max="2.5" step="0.1" value={amplitude} onChange={e=>setAmplitude(Number(e.target.value))}/></label>
      <label className="text-xs text-slate-400">Frequency: {frequency.toFixed(1)}<input className="mt-2 w-full accent-sky-300" type="range" min="0.2" max="2.5" step="0.1" value={frequency} onChange={e=>setFrequency(Number(e.target.value))}/></label>
      <label className="text-xs text-slate-400">Phase: {phase.toFixed(1)}<input className="mt-2 w-full accent-sky-300" type="range" min="0" max="6.2" step="0.1" value={phase} onChange={e=>setPhase(Number(e.target.value))}/></label>
    </div>
    <p className="mt-3 text-xs text-slate-500">Change the parameters to recompute and redraw the plotted function.</p>
  </section>;
}