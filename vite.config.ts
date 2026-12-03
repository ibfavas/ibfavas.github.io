import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build as esbuild } from 'esbuild';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { pageTitles } from './src/lib/pageTitles';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'static-route-titles-and-semantic-prerender',
      apply: 'build',
      enforce: 'post',
      async closeBundle() {
        const outDir = path.resolve(process.cwd(), 'dist');
        const indexPath = path.join(outDir, 'index.html');
        if (!fs.existsSync(indexPath)) {
          this.error('Missing built dist/index.html for static prerender');
        }
        const baseHtml = fs.readFileSync(indexPath, 'utf8');

        const ssrResult = await esbuild({
          entryPoints: [path.resolve(process.cwd(), 'src/lib/prerenderStatic.tsx')],
          bundle: true,
          platform: 'node',
          format: 'esm',
          target: 'node20',
          jsx: 'automatic',
          packages: 'external',
          write: false,
        });
        const tmpModPath = path.resolve(process.cwd(), 'node_modules/.prerender-static.mjs');
        fs.mkdirSync(path.dirname(tmpModPath), { recursive: true });
        fs.writeFileSync(tmpModPath, ssrResult.outputFiles[0].text, 'utf8');

        try {
          const mod = (await import(pathToFileURL(tmpModPath).href + `?t=${Date.now()}`)) as {
            renderStaticRouteMarkup: (route: string) => string;
          };

          for (const [route, title] of pageTitles) {
            const escapedTitle = title
              .replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;');
            const canonicalUrl = `https://favas.is-a.dev${route === '/' ? '/' : route}`;
            const staticBody = mod.renderStaticRouteMarkup(route);
            const html = baseHtml
              .replace(/<title>.*?<\/title>/, () => `<title>${escapedTitle}</title>`)
              .replace(
                /<link rel="canonical" href="[^"]*"\s*\/>/,
                () => `<link rel="canonical" href="${canonicalUrl}" />`
              )
              .replace(
                '<div id="root"></div>',
                () => `<div id="root">${staticBody}</div>`
              );

            if (route === '/') {
              fs.writeFileSync(indexPath, html, 'utf8');
            } else {
              const rel = route.slice(1);
              const dirTarget = path.join(outDir, rel, 'index.html');
              const flatTarget = path.join(outDir, `${rel}.html`);
              fs.mkdirSync(path.dirname(dirTarget), { recursive: true });
              fs.writeFileSync(dirTarget, html, 'utf8');
              fs.writeFileSync(flatTarget, html, 'utf8');
            }
          }
        } finally {
          if (fs.existsSync(tmpModPath)) fs.unlinkSync(tmpModPath);
        }
      },
    },
  ],
  server: {
    port: 3000,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-three': ['three'],
          'vendor-motion': ['framer-motion'],
        },
      },
    },
  },
});
