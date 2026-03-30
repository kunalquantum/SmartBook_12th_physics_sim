# HSC Physics Simulators
### React + Vite · Maharashtra Board Class 12 · 2025–26

A modular, fully interactive physics simulation lab. Each topic has its own dedicated simulator with real-time canvas rendering, sliders, and live formula readouts.

---

## Quick start (development)

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Production build (already built)

The `dist/` folder contains the compiled, ready-to-serve build.

Serve with any static file server:
```bash
npx serve dist
# or
python3 -m http.server 5173 --directory dist
```

---

## Simulators included (12 fully interactive)

| Simulator | Chapter | What it does |
|-----------|---------|-------------|
| **SHM Visualizer** | Ch 05 | x, v, a graphs + KE/PE energy bars, RK integration |
| **Young's Double Slit** | Ch 07 | Fringe pattern, wavelength colors, β = λD/d live |
| **Photoelectric Effect** | Ch 14 | Einstein equation, metal selector, KE vs freq graph |
| **LCR Resonance** | Ch 13 | Resonance curve, Q-factor, phase toggle |
| **Bohr Model** | Ch 15 | Orbits, energy levels, transition photon emission |
| **Radioactive Decay** | Ch 15 | N(t) curve, half-life, animated atom grid, isotope picker |
| **Logic Gates** | Ch 16 | All 7 gates, live SVG gate symbol, truth table |
| **Simple Pendulum** | Ch 05 | RK4 physics, damping, KE/PE bars, θ(t) graph |
| **Standing Waves** | Ch 06 | String, open pipe, closed pipe — all harmonics |
| **Circular Motion** | Ch 01 | Horizontal, vertical circle, banking of roads |
| **Doppler Effect** | Ch 06 | Wave rings, source/observer directions |
| **Bernoulli's Theorem** | Ch 02 | Venturimeter with manometers and flow particles |

26 additional placeholders ready for expansion (all chapters covered).

---

## Architecture

```
src/
├── App.jsx                  # Sidebar + routing shell
├── App.module.css           # Dark lab aesthetic
├── index.css                # Global design tokens (CSS variables)
├── data/
│   └── chapters.js          # All 15 chapters + 36 simulator entries
├── components/
│   ├── SimShell.jsx         # Reusable simulator layout (canvas + controls + formulas)
│   └── SimShell.module.css
└── simulators/
    ├── index.jsx            # Lazy-loading router
    ├── SHM.jsx
    ├── YDSE.jsx
    ├── Photoelectric.jsx
    ├── LCR.jsx
    ├── BohrModel.jsx
    ├── RadioactiveDecay.jsx
    ├── LogicGates.jsx
    ├── Pendulum.jsx
    ├── StandingWaves.jsx
    ├── CircularMotion.jsx
    ├── Doppler.jsx
    └── Bernoulli.jsx
```

## Adding a new simulator

1. Create `src/simulators/MyTopic.jsx` — use `SimShell`, `Slider`, `Readout`, `Formula` from `../components/SimShell`
2. Add to `MAP` in `src/simulators/index.jsx`
3. Add entry to `src/data/chapters.js`

SimShell props: `title`, `desc`, `color`, `canvas` (ReactNode), `controls` (ReactNode), `formulas` (ReactNode)

---

## Design

- **Aesthetic**: Dark scientific lab — `#0a0a0b` void background, amber accent `#f5a623`
- **Fonts**: Fraunces (display), DM Sans (body), DM Mono (numbers/code)
- **Each simulator**: canvas (left, ~70%) + controls panel (right, ~240px)
- **No external physics libraries** — pure canvas 2D API + RK4 where needed
- **Code-split by simulator** — each loads lazily (fast initial load)
