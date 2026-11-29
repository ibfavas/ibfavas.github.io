let acceleratedScene: Promise<boolean> | undefined;

// Probing the graphics driver can block. Check once in a worker when supported.
export function supportsAcceleratedScene() {
  if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return Promise.resolve(true);
  return acceleratedScene ??= new Promise<boolean>(resolve => {
    try {
      const worker = new Worker(new URL('./webglProbe.worker.ts', import.meta.url), { type: 'module' });
      function finish(available: boolean) {
        worker.terminate();
        resolve(available);
      }
      worker.onmessage = event => finish(event.data !== false);
      worker.onerror = () => finish(true);
    } catch {
      resolve(true);
    }
  });
}
