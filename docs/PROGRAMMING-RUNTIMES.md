# Programming workbench: runtime matrix

The editor and the execution engine are intentionally separate concepts. Syntax highlighting does not imply that a compiler exists.

| Language | Editor | Execution in this project |
|---|---|---|
| JavaScript | Monaco | Browser Worker, time-limited |
| TypeScript | Monaco | Transpiled with the TypeScript compiler, then browser Worker |
| Python | Monaco | Pyodide WebAssembly in `public/workers/pyodide.worker.js` |
| HTML | Monaco | Sandboxed iframe preview |
| CSS | Monaco | Sandboxed iframe preview |
| Java, C, C++, Go, Rust, SQL, Bash | Monaco | Requires an explicitly configured, trusted Piston-compatible endpoint |

## Python runtime troubleshooting

1. Open DevTools → Network and filter for `pyodide.js` and `.wasm`.
2. Confirm `https://cdn.jsdelivr.net/pyodide/v0.27.5/full/pyodide.js` and the WebAssembly assets are not blocked by an extension, firewall or Content Security Policy.
3. Confirm `/workers/pyodide.worker.js` returns HTTP 200 from the deployed origin.
4. The first run needs network access. Later runs reuse the worker/runtime for the page session.
5. Use Restart if an execution hits the 20-second watchdog or the worker reports an error.

Python code runs in the user's browser, not on Cloudflare. The worker improves responsiveness; it is not a hardened security boundary for untrusted programs. Pyodide's package support differs from native CPython, and packages requiring native system libraries may not work.

## Compiled language endpoint

For Java, C/C++, Go, Rust, SQL and Bash, configure a self-hosted Piston-compatible service in the workbench. Restrict access, set execution and memory limits, enable CORS only for the MCI origin, and do not expose an unauthenticated compiler service to the public internet. Code submitted to that endpoint leaves the browser. Never put service credentials in client-side source.
