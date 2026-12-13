import katex from "katex";
import "katex/dist/katex.min.css";

export default function MathBlock({ expression }: { expression: string }) {
  const html = katex.renderToString(expression, { displayMode: true, throwOnError: false, strict: "ignore" });
  return <div className="overflow-x-auto py-4 text-slate-100" dangerouslySetInnerHTML={{ __html: html }} />;
}