/* MCI Python runtime worker. Pyodide is loaded lazily from its versioned CDN. */
importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.5/full/pyodide.js');
let runtime;
let queue = Promise.resolve();
async function initialize() {
  if (!runtime) {
    self.postMessage({ type: 'status', message: 'Downloading Python WebAssembly runtime…' });
    runtime = await loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/' });
    runtime.setStdout({ batched: (text) => self.postMessage({ type: 'stdout', text }) });
    runtime.setStderr({ batched: (text) => self.postMessage({ type: 'stderr', text }) });
    self.postMessage({ type: 'ready', version: runtime.version });
  }
  return runtime;
}
self.onmessage = (event) => {
  const message = event.data || {};
  if (message.type !== 'run') return;
  queue = queue.then(async () => {
    try {
      const py = await initialize();
      self.postMessage({ type: 'status', message: 'Executing Python…' });
      await py.runPythonAsync(String(message.code || ''));
      self.postMessage({ type: 'complete' });
    } catch (error) {
      self.postMessage({ type: 'error', message: error && error.message ? error.message : String(error) });
    }
  });
};
