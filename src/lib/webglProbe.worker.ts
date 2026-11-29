import { sceneContextOptions, usesSoftwareRenderer } from './webglContext';

const canvas = new OffscreenCanvas(1, 1);
const context = canvas.getContext('webgl2', sceneContextOptions);
// Some browsers expose WebGL only on a document canvas.
const available = context ? !usesSoftwareRenderer(context) : undefined;
context?.getExtension('WEBGL_lose_context')?.loseContext();
self.postMessage(available);
