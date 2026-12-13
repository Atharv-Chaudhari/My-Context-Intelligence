# Security notes

- Never commit API keys, tokens, passwords or private documents.
- Never place AI provider secrets in browser-side JavaScript. Use server-side Worker secrets and authenticated API routes when those features are implemented.
- Static files published to Cloudflare Workers Static Assets are public. A frontend login screen does not protect static files or MDX content.
- The JavaScript playground is intended for trusted personal snippets. For public/untrusted code, execute in a strongly isolated sandbox (for example a sandboxed iframe with a restrictive CSP) and do not expose parent-window credentials or privileged APIs.
- Pyodide executes in the browser, not in a server-side security boundary. It is suitable for personal experiments but package support, filesystem access and system-level behavior differ from native Python.
- Do not add arbitrary remote code execution to the public Worker. Use a dedicated isolated execution service with quotas, timeouts, network restrictions and disposable environments.
- Validate all user input on the server. Treat URL redirect destinations, uploaded files and MDX content as untrusted.
- Keep private notes out of the static content collection. Implement authenticated server-side retrieval before introducing private content.
