export const sceneContextOptions: WebGLContextAttributes = {
  alpha: true,
  antialias: true,
  failIfMajorPerformanceCaveat: true,
};

export function usesSoftwareRenderer(context: WebGL2RenderingContext) {
  const details = context.getExtension('WEBGL_debug_renderer_info');
  const adapter = details ? context.getParameter(details.UNMASKED_RENDERER_WEBGL) : '';
  return /swiftshader|llvmpipe|softpipe|software rasterizer|basic render driver/i.test(adapter);
}
