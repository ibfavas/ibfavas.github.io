# Mohammad Favas S — Portfolio (`The Night Watch`)

Interactive Three.js / React 18 portfolio (`The Night Watch`) paired with a static semantic Classic Archive view and pre-rendered technical writeups.

## Development & Verification

```bash
npm install
npm run dev        # local dev server (supports /?perf=1 telemetry overlay)
npm run build      # typecheck + Vite bundle + static HTML route prerendering
npm run preview    # serve dist/ locally
npm run perf:check # headless runtime performance smoke test against dist/
```

## Runtime Telemetry & Performance Budgets

- Append `?perf=1` to any local dev or preview URL (`http://localhost:4173/?perf=1`) to enable the live frame-time, p50/p95/p99, draw-call, texture, DPR, proximity-rate, and JS heap overlay. The overlay stays inert when `?perf=1` is not present.
- `npm run perf:check` is a **headless regression smoke test** meant to catch accidental draw-call, popup, scroll long-task, layout-shift, or heap regressions against [docs/perf-budgets.md](docs/perf-budgets.md). It launches headless Chromium with ANGLE Vulkan GPU when available (or SwiftShader fallback) and **is not a substitute for physical desktop or mobile device traces**.
