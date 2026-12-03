# Runtime Performance Budgets

These budgets govern post-load runtime smoothness, input latency, transition responsiveness, reading/scroll feel, and session memory for The Night Watch portfolio.

> Note: Cold-load metrics (TTI, shader warmup, bundle splitting, media size) are tracked separately under Stage 6.2 Part A.

## Targets

| Metric | Desktop | Phone profile |
| --- | --- | --- |
| FPS (Home / Dawn / Interior) | `60–61` / `60` / `60` | `>= 55` sustained (`60` target) |
| p95 frame time, world views | `<= 20 ms` | `<= 22 ms` |
| Frames over `50 ms` in scripted walkthrough | `0` (zone loads excluded) | `0` |
| Popup first paint after input | `<= 100 ms` | `<= 100 ms` |
| Panel tab switch | `<= 50 ms` | `<= 50 ms` |
| Game input to response | `<= 50 ms` | `<= 50 ms` |
| Reading scroll p95 frame time (scenarios 10–12) | `<= 20 ms` | `<= 22 ms` |
| Long tasks `> 50 ms` during reading scroll | `0` after initial render | `0` after initial render |
| CLS across full writeup scroll | `< 0.1` | `< 0.1` |
| Writeup panel full content interactive | `<= 300 ms` (progressive / pre-rendered) | `<= 300 ms` |
| Draw calls, Watchtower view | `< 300` | `< 300` |
| JS heap growth, 5-min session loop | `<= 10 MB` | `<= 10 MB` |
| Texture memory / active textures | `<= 16` textures (Home <= 8, Interior <= 14) | Same |

## Measurement Method

1. **In-app `?perf=1` overlay (`src/components/PerfOverlay.tsx`):**
   Open `/?perf=1` in dev (`npm run dev`) or local preview (`npm run preview`). The overlay stays inert in normal visits without `?perf=1` and displays live FPS, a 60-sample frame-time bar graph, rolling `p50`/`p95`/`p99` frame times, WebGL draw calls, active textures, shader programs, active DPR, proximity checks/sec, and Chrome JS heap usage.
2. **Headless smoke check (`npm run perf:check`):**
   Serves `dist/` on a local preview port (`4174`) and runs [`scripts/perf-check.mjs`](../scripts/perf-check.mjs) with Chromium (ANGLE Vulkan GPU when available, SwiftShader fallback otherwise) covering Home idle, spawn-popup check, Watchtower draw calls/textures, `#cve-2026-12261` writeup panel open + reading scroll, adjacent writeup switches, Classic Archive toggle, and session JS heap growth.
3. **Throttled DevTools profile & physical device:**
   In Chrome DevTools, record traces at `4x` CPU slowdown + `12 Mbps / 45 ms RTT` network (`390x844`) and compare against a real mobile walk-through on CMF Phone 2 Pro with `?perf=1`. Physical device numbers outrank headless or emulated runs wherever they differ.
