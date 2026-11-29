import { WebGLRenderer } from 'three';
import { sceneContextOptions, usesSoftwareRenderer } from './webglContext';

export function createSceneRenderer() {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', sceneContextOptions);
  if (!context) throw new Error('WebGL acceleration is unavailable.');

  // Some browser configurations expose a software renderer despite the performance hint.
  if (usesSoftwareRenderer(context)) {
    context.getExtension('WEBGL_lose_context')?.loseContext();
    throw new Error('WebGL uses software rendering.');
  }

  return new WebGLRenderer({ canvas, context });
}

export function resizeScene(renderer: WebGLRenderer, width: number, height: number) {
  const maxPixelRatio = Math.sqrt(900_000 / (width * height));
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5, maxPixelRatio));
  renderer.setSize(width, height, false);
}
