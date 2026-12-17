# MCI Code Workbench

## Local execution
- JavaScript: browser Worker for UI responsiveness, 5-second limit. A Worker is not a security sandbox; do not run untrusted code.
- TypeScript: transpiled with the TypeScript compiler, then executed in the same Worker. A Worker is not a security sandbox; do not run untrusted code.
- HTML/CSS: sandboxed iframe preview.
- Python: Pyodide WebAssembly runs in a dedicated classic Web Worker served from `public/workers/pyodide.worker.js`. The worker loads the pinned jsDelivr runtime lazily, captures stdout/stderr, reuses the initialized interpreter for the page session, and is terminated after a 20-second watchdog timeout.

## Compiled languages
Java, C, C++, Go, Rust, SQL and Bash have Monaco language modes and starter examples. To execute them, configure a Piston-compatible sandbox endpoint in the workbench. The official public Piston API is no longer freely available, so MCI does not silently depend on an unauthenticated public endpoint.

For local experimentation, run your own Piston instance following its upstream deployment documentation: https://github.com/engineer-man/piston . A self-hosted instance must be reachable from the browser, allow the MCI origin through CORS, and be protected from public abuse. Do not expose an unrestricted compiler service to the internet.

The endpoint configured in the UI receives submitted source code and stdin. Only use an endpoint you operate or trust. For production, put it behind authentication, rate limits, resource limits and network restrictions.

## Python runtime troubleshooting
1. Confirm `/workers/pyodide.worker.js` returns HTTP 200 from the deployed site.
2. Open browser DevTools → Network and filter for `pyodide`.
3. Confirm the versioned `https://cdn.jsdelivr.net/pyodide/v0.27.5/full/` assets load without 404, CORS or CSP errors.
4. If your deployment has a restrictive Content-Security-Policy, allow the required jsDelivr script/wasm origin.
5. Hard-refresh after a deployment to avoid stale cached chunks.
6. The first load downloads WebAssembly and standard runtime assets; subsequent runs reuse the live worker until it is restarted or the page is closed. Python packages that depend on native system libraries may not be supported by Pyodide.
