<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="Mohammad Favas S, The Night Watch interactive 3D cybersecurity portfolio">
</p>

<p align="center">
  <img src="./public/brand/lockup-horizontal-dark.png" width="340" alt="Mohammad Favas S — Watch Beam F horizontal lockup">
  <br>
  <sub><strong>Watch Beam F</strong> — <code>F</code> is the watchtower, the lime dot is the signal lamp, the soft beam sweeps the watch, the amber crescent marks night turning toward dawn, and the base line is the canal. Palette: Night Ink <code>#07110D</code> · Watch Lime <code>#D4FF00</code> · Dawn Amber <code>#F2B544</code> · Case Cream <code>#F6EEDC</code> · Canal Teal <code>#123B36</code>.</sub>
</p>

<p align="center">
  <a href="https://favas.is-a.dev">🌐 Live Portfolio</a> ·
  <a href="#play">🕹️ How to Play</a> ·
  <a href="#physics">⚙️ Physics &amp; Collision</a> ·
  <a href="#stack">🧱 Technical Stack</a> ·
  <a href="#ai">🤖 AI in Development</a> ·
  <a href="#setup">💻 Local Setup</a>
</p>

This repository holds the source code and 3D assets for **Mohammad Favas S's** cybersecurity portfolio at [favas.is-a.dev](https://favas.is-a.dev). You walk or cycle across a rain-swept coastal village in Kerala at night, open disclosed Python NLTK vulnerabilities and detection engineering writeups, play three security mini-games, or switch at any point to a static Classic Archive.

## 📸 Inside the world

<table>
  <tr>
    <td width="50%" align="center">
      <img src="./assets/readme/world-desktop.png" width="100%" alt="The Night Watch 3D coastal world at night with lantern lighting, rain, paddy fields, and zone pins">
      <br><sub>🌙 North Bank canal paths, Case Room entrance, and interactive zone beacons</sub>
    </td>
    <td width="50%" align="center">
      <img src="./assets/readme/fairground-osint.png" width="100%" alt="South Bank Fairground modal showing the OSINT Challenge round interface">
      <br><sub>🎯 South Bank Fairground modal with Quiz, hashed OSINT, and Spot the Phish</sub>
    </td>
  </tr>
</table>

<a id="play"></a>

## 🕹️ How to play and explore

The portfolio works like a small top-down exploration game with mouse, touch, and keyboard controls.

- 🚶 Walk anywhere with `W A S D` or Arrow keys, or click/tap any ground tile or glowing beacon pin to pathfind there automatically. Beacon markers show only their glowing dot at a distance and reveal their single point title on arrival (with hysteresis in [`proximityController.ts`](src/world/proximityController.ts)).
- 🚲 Walk up to the parked roadster bicycle outside Home and press `R` (or tap `Ride` in the HUD) to cover long paths at double speed.
- 🎥 Press `C` or use the camera button to switch between `Follow`, `Watchtower`, and `Street`, click `See the whole world` for a wide view, or scroll and pinch to zoom.
- 🏠 Head north into the central `Office` building to open the Case Room interior. Desktop lets you walk between furniture stations; mobile adds a quick-jump bar along the bottom for `CVEs`, `Projects`, `Writeups`, and `Credentials`.
- 🎮 Cross the eastern canal bridge (`x = 6.5`) to South Bank to play three mini-games: a 5-question Security Quiz, a 3-round OSINT Challenge whose answers are SHA-256 hashed client-side so viewing source won't reveal them, and Spot the Phish email triage rounds.
- 🌅 Opening both disclosed CVEs (`CVE-2026-12261`, `CVE-2026-81723`) and five engineering dossiers reaches `7/7`, transitions the monsoon night into dawn over 8 seconds, and unlocks the summary card. `Walk again` resets the world back to night.
- 📄 Switch between `3D` and `Read` in the top-bar segmented pill (or open deep links such as `/?view=classic`, `/#classic`, or `/writeups/cve-2026-12261`) to read everything in the light-mode Classic Dawn Edition without losing your avatar position, collected dossiers, camera mode, or sound setting.
- ⏳ First-paint Beacon loading overlay lives inline in [`index.html`](index.html) (`#07110D`, CSS/SVG concentric lime ring, milestone-driven progress via [`beaconSplash.ts`](src/lib/beaconSplash.ts), `500 ms` minimum display, and a `15 s` stall fallback link straight to Classic Read mode).
- 🎵 Click the top-right speaker icon to load and loop the `night-watch-theme` soundtrack (`0.18` master gain, smooth `-6 dB` duck while reading or indoors, subtle `+2 dB` high-shelf lift at dawn, and automatic pause when hiding the tab).

<a id="physics"></a>

## ⚙️ How physics and navigation work

<p align="center">
  <img src="./assets/readme/physics-and-architecture.svg" width="100%" alt="Character movement kinematics, circular collider resolution, canal bridge routing, and lazy asset pipeline diagram">
</p>

Character movement uses 2D kinematic integration and analytic terrain formulas inside React Three Fiber's `useFrame` loop ([`FavasCharacter.tsx`](src/world/FavasCharacter.tsx) and [`worldLayout.ts`](src/world/worldLayout.ts)). Keeping all physics in plain TypeScript avoids pulling a WASM rigid-body engine into the browser and keeps mobile frame times predictable.

- Frame steps clamp elapsed time at `0.1 s` (`100 ms`), so switching tabs or dropping a frame will not warp the character through walls or off the bridge.
- On foot, movement runs at `4.85 u/s` outdoors and `2.8 u/s` indoors, smoothing body rotation at turn speed `9.0`. Riding the bicycle raises max speed by `2.2x` (`10.67 u/s`) using `18.0 u/s^2` acceleration, `24.0 u/s^2` braking, steering yaw damping (`4.6`), front-fork spin, and rider lean into turns. Entering wet paddy edges drops cycle speed back to `1.0x`.
- Walkable areas are bounded across North Bank (`Z: -32..16.5`), South Bank (`Z: 27.4..38.5`), the timber bridge (`X: 5.35..7.65`, `Z: 16.2..28.0`), and the houseboat jetty (`X: -4.2..-2.2`). Horizontal steps on the bridge clamp to its wooden `X` rails rather than jumping across water, and clicking across the canal plans a zero-allocation 3-point route through the bridge gates (`Z = 16.1` to `Z = 27.8`).
- Buildings, benches, fairground stalls, and trees act as circular `(x, z, radius)` colliders that push the character out radially on contact. If click-to-walk progress stalls against a collider (`< 28%` of expected step distance), the solver compares left and right perpendicular candidate steps, slides around the corner, and clears blocked targets after `0.55 s`.
- `getGroundHeight(x, z)` calculates ground height analytically from the sinusoidal bridge arch (`0.08 + sin(pi * t) * 0.75`) and stepped jetty ramps so feet, lantern light, and bicycle wheels follow the slope without per-frame raycasts. Instanced rain droplets in [`Atmosphere.tsx`](src/world/Atmosphere.tsx) recycle inside shelter boxes (porch, Old Tree canopy, Case Room roof) and emit surface splash rings beneath moving feet.

<a id="stack"></a>

## 🧱 Technical stack

| Category | Tool or library | Role in this project |
| :--- | :--- | :--- |
| UI core | React 18 & TypeScript | Portfolio state (`NightWatchShell`), lazy modal splitting, typed world refs and dossier records. |
| 3D engine | Three.js (`0.173`) | WebGL rendering, GLSL sky/water/rain shaders, shadows, and explicit geometry/texture disposal. |
| React 3D layer | `@react-three/fiber` & `@react-three/drei` | Declarative scene tree, clamped `useFrame` updates, `.glb` mesh loading (`useGLTF`), and 3D-projected HTML pins (`Html`). |
| Styling & motion | Tailwind CSS v3 & Framer Motion | Theme tokens for night and dawn palettes, responsive drawers, and `prefers-reduced-motion` support. |
| Routing & icons | React Router v6 & Lucide React | Hash/path routes (`/#threat-intel-pipeline`, `/writeups/...`, `/lab`, `/projects`) and HUD icons. |
| Build & SSR | Vite 6 & `esbuild` | Lazy chunk splitting plus post-build static HTML pre-rendering (`vite.config.ts` and `prerenderStatic.tsx`) for crawlers and No-JS fallback. |
| Audio | WebAudio API (`soundEngine.ts`) | Gesture-gated OGG/MP3 loop with linear fades, `-6 dB` ducking, `+2 dB` dawn lift, `visibilitychange` suspend/resume, and synth UI ticks. |
| 3D modeling | Blender Python scripts (`tools/blender/`) | Procedural generators for low-poly coastal terrain, buildings, props, bicycle, cats, and character `.glb` assets. |
| Perf tooling | Playwright + ANGLE Vulkan (`scripts/perf-check.mjs`) | Regression smoke check (`npm run perf:check`) plus `?perf=1` live frame-time overlay (`PerfOverlay.tsx`). |
| Hosting | Cloudflare Pages & `is-a.dev` | Static hosting with security headers (`public/_headers`) for `favas.is-a.dev`. |

<a id="ai"></a>

## 🤖 AI in development

I built this project with AI coding assistants and generative tools across engineering, media creation, optimization, and editing:

- AI coding tools helped write the React Three Fiber world loop, coordinate collision and bridge routing math, progressive GLB loading, mobile Case Room quick-bar, and `?perf=1` telemetry overlay.
- Procedural Blender Python scripts under `tools/blender/` generated the `.glb` world assets, and the stereo `night-watch-theme` audio track was generated for this repository without external third-party samples.
- Precompiled writeup HTML (`src/data/writeupsHtml.ts`), dead-code cleanup, headless Chromium checks, and README formatting were iterated with AI assistance and verified on desktop and Android.

All disclosed vulnerabilities (`CVE-2026-12261`, `CVE-2026-81723`), engineering writeups (`Peelr`, `NetPulse`, `SiteGuard`, `Threat Intelligence Pipeline`, `Linux Hardening`), OSINT photography, and background history are my own work.

<a id="setup"></a>

## 💻 Local development

Requires Node.js 20+ (`npm install`):

```bash
npm run dev        # Start local dev server (supports /?perf=1 live telemetry)
npm run build      # Typecheck, bundle with Vite, and prerender static HTML routes
npm run preview    # Serve dist/ locally on port 4173
npm run perf:check # Run headless Chromium WebGL & reading-scroll smoke tests
```

Append `?perf=1` to any local URL (such as `http://localhost:4173/?perf=1`) to inspect FPS, frame histogram, `p50/p95/p99` frame times, WebGL draw calls, textures, DPR, proximity check rate, and JS heap size. Targets are listed in [`docs/perf-budgets.md`](docs/perf-budgets.md).

## 📁 Project structure

```text
├── assets/readme/      # Vector diagrams and screenshots rendered in this README
├── public/
│   ├── audio/          # Lazy-loaded OGG primary and MP3 fallback ambient music
│   ├── models/         # Exported Blender GLB meshes (terrain, buildings, props)
│   └── assets/         # Optimized WebP writeup diagrams, certificates, OSINT imagery
├── scripts/
│   └── perf-check.mjs  # Automated checks for frame budget, scroll CLS, heap, and errors
├── src/
│   ├── components/     # HUD, WorkPanel drawer, Fairground games, ClassicView, PerfOverlay
│   ├── data/           # Portfolio records, SHA-256 OSINT puzzles, precompiled writeups HTML
│   ├── lib/            # SoundEngine, Beacon splash & Classic route helpers, SSR & WebGL checks
│   └── world/          # Kinematic physics, collision bounds, camera rig, lighting, entities
└── tools/blender/      # Procedural Python scripts that build public/models/*.glb
```
