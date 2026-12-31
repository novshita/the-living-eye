# 👁️ The Living Eye

### A Cinematic ASCII Art Experience

**Live:** https://novshita.github.io/the-living-eye/ (desktop Chrome recommended; add `?debug` for the FPS counter)

| The eye awake (t = 9 s) | The heart formed (t = 37 s) |
| --- | --- |
| ![The ASCII eye, open and looking at the viewer](docs/screenshots/eye.png) | ![Dust particles gathered into a heart inside the nebula](docs/screenshots/heart.png) |

The Living Eye is an experimental, browser-based creative coding project that transforms a realistic human eye into an immersive ASCII art experience.

The project combines 3D rendering, procedural animation, custom shaders, and character-based visual rendering to create a cinematic journey from a living human eye into a mysterious cosmic universe.

The experience begins in darkness. A human eye gradually emerges, opens, and subtly responds to the viewer. As the camera moves closer to the pupil, the eye transforms into a gateway to another dimension, revealing a cosmic environment filled with particles, stars, and a glowing nebula.

**The central idea: Make the viewer forget that they are looking at ASCII characters until they look closely.**

---

## ✨ Project Vision

This project explores how traditional ASCII art can be transformed into a modern, interactive visual experience.

Rather than using static ASCII illustrations, the project uses real-time rendering to convert 3D scenes into character-based visuals.

The goal is to combine realistic anatomy with an artistic digital atmosphere while maintaining a cinematic storytelling experience.

### Experience Preview

The experience is planned around six scenes:

| Scene | Description |
|---|---|
| 01. Awakening | An eye gradually emerges from complete darkness. |
| 02. The Eye Opens | A realistic human eye opens, revealing its detailed iris and pupil. |
| 03. Looking at You | The eye responds subtly to cursor movement and blinks naturally. |
| 04. The Zoom | The camera moves towards the iris and enters the pupil. |
| 05. Entering Another World | ASCII characters transform into a particle tunnel. |
| 06. The Cosmic Reveal | A cosmic environment emerges with stars, particles, and a glowing nebula. |

---

## 🎨 Visual Direction

**Style:** Cinematic Hybrid ASCII

The visual identity combines:

- Realistic human eye anatomy.
- Detailed iris and pupil textures.
- Subtle futuristic lighting.
- Deep black backgrounds.
- Restrained icy blue and violet highlights.
- Organic movement and cinematic camera transitions.
- Real-time ASCII character rendering.

The visual experience should feel mysterious, immersive, elegant, and atmospheric rather than overly futuristic or neon-heavy.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React | Application structure and UI |
| TypeScript | Type-safe development |
| Vite | Development environment and build tooling |
| Three.js | 3D scenes, camera, lighting, and geometry |
| GLSL | Custom GPU shaders and visual effects |
| GSAP | Cinematic animation timelines |
| HTML Canvas | Character rendering and supporting visual operations |

The project will use a modular architecture that separates rendering, animation, scene management, and application logic.

---

## ⚙️ Core Technical Features

### 1. Real-time ASCII Rendering

3D scenes are rendered into an offscreen texture and converted into ASCII characters using luminance-based character mapping.

The rendering pipeline includes:

- Brightness sampling.
- Character density mapping.
- Adjustable ASCII resolution.
- Character spacing and aspect-ratio correction.
- Subtle colour support.
- GPU acceleration where appropriate.

### 2. Realistic Eye Animation

The eye will use a suitable 3D model with realistic anatomy.

Planned animation features:

- Gradual eye opening.
- Natural blinking.
- Subtle eyeball rotation.
- Cursor tracking.
- Pupil dilation.
- Cinematic camera movement.

### 3. Cinematic Transitions

The eye-to-space transformation will combine:

- Camera zoom.
- Radial distortion.
- Pupil expansion.
- Particle generation.
- ASCII character transformation.
- Continuous camera movement.

### 4. Procedural Cosmic Environment

The final scene will feature:

- Dynamic starfields.
- Procedural particles.
- Nebula-like formations.
- Depth and atmospheric effects.
- A glowing cosmic composition.

The cosmic environment will maintain the project's ASCII visual identity.

---

## 📁 Project Structure

```text
the-living-eye/
│
├── public/
│   ├── models/
│   ├── textures/
│   └── fonts/
│
├── src/
│   ├── components/
│   ├── engine/
│   ├── ascii/
│   ├── animations/
│   ├── scenes/
│   ├── shaders/
│   ├── hooks/
│   ├── styles/
│   ├── App.tsx
│   └── main.tsx
│
├── Spec.md
├── README.md
└── package.json
```

The structure may evolve as implementation progresses.

---

## 🚀 Getting Started

### Prerequisites

- Node.js (LTS recommended).
- npm.
- Git.
- VS Code or another suitable code editor.

### Installation

Clone the repository:

```bash
git clone <repository-url>
cd the-living-eye
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal.

Review helpers (query parameters):

- `?debug` shows a live FPS counter.
- `?cell=N` pins the glyph size in CSS pixels (default 12 on desktop, 9 on phones) and disables adaptive density. Smaller values give a denser grid.
- `?reduced` previews the reduced-motion cut without changing OS settings.
- `?t=SECONDS` starts the master timeline at that second, to jump to a scene. Scene 03 starts at 7, the zoom at 17, the tunnel at 22, the reveal at 25, the heart has formed by 40.

### Production Build

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

### Deployment

Every push to `main` runs `.github/workflows/deploy.yml`, which builds the site with the repository name as the base path and publishes it to GitHub Pages. One-time setup: in the repository's Settings → Pages, set **Source** to **GitHub Actions**. The site lives at https://novshita.github.io/the-living-eye/.

---

## ⚡ Performance and Accessibility

- **Adaptive density.** The engine measures the frame rate every second; after the first three seconds, whenever it stays below 45 FPS the glyph size grows by 2 px (fewer cells to fill), up to 20 px. Pinning `?cell=` disables this.
- **Reduced motion.** When the OS asks for reduced motion, the zoom, warp and tunnel are replaced by a fade to black and a fade-in of the formed heart. The eye still emerges, opens, tracks and blinks.
- **Portrait screens** keep the horizontal field of view so the whole eye fits the width.
- **No WebGL** shows a plain text message instead of a blank page.
- The canvas carries a role and description for screen readers; any key, click, tap or scroll skips the wait before the zoom, and restarts the experience once it has ended.

**Measured performance:** 120 FPS at the default 12 px cell on the live site, read from the `?debug` overlay in Chrome on a macOS laptop with a 120 Hz display (31 Dec 2026). The frame rate is capped by the display refresh, so the renderer has headroom; adaptive density never engaged.

**Browsers tested:** Chrome (live site and headless screenshots). Firefox and Safari untested.

---

## 🧩 Development Roadmap

Development will follow a milestone-based approach.

- [x] Milestone 1 — Project foundation and Three.js setup.
- [x] Milestone 2 — ASCII rendering engine (GPU shader).
- [x] Milestone 3 — Procedural 3D eye.
- [x] Milestone 4 — Eye animation and interaction.
- [x] Milestone 5 — Cinematic zoom and transition.
- [x] Milestone 6 — Procedural cosmic environment.
- [x] Milestone 7 — Performance optimisation and deployment.

Each milestone must be implemented, tested, and visually reviewed before proceeding.

---

## 🎯 Project Goals

The project aims to demonstrate practical experience with:

- Creative programming.
- Real-time graphics rendering.
- Three-dimensional environments.
- GPU shaders.
- Procedural animation.
- ASCII art generation.
- Interactive web experiences.
- Performance optimisation.
- Visual storytelling.

---

## 🤝 Development Approach

Claude Code will assist with implementation, debugging, architectural decisions, and technical documentation.

Human review will be involved in:

- Selecting and approving visual assets.
- Evaluating ASCII rendering quality.
- Reviewing eye anatomy and animation.
- Approving cinematic transitions.
- Reviewing the final visual experience.

The project will be developed incrementally, with emphasis on both technical correctness and visual quality.

---

## 📌 Current Status

**Status:** Complete. All seven milestones implemented, visually reviewed, deployed to GitHub Pages and measured at 120 FPS.

The ASCII renderer is a custom GPU pass (`src/ascii/`): the scene is drawn into a multisampled render target with one texel per character cell, and a full-screen fragment shader maps each cell's luminance to a glyph from a canvas-generated atlas. Three.js AsciiEffect was skipped because its DOM text output cannot reach the grid sizes and frame rate this project needs.

The eye is procedural rather than a GLB asset (`src/scenes/eye.ts`), because no suitable licensed model was available and the spec forbids assuming model capabilities. One sphere's material draws sclera, iris fibres and pupil in the shader from the object-space direction, so gaze rotation and pupil dilation are a mesh rotation and a uniform. A glossy additive cap over the iris provides the corneal highlight. Upper and lower lids are dark sphere shells that pivot around the corner-to-corner axis.

Animation is split in two (`src/animations/`): `director.ts` owns the GSAP master timeline (Scene 01 raises the ASCII exposure so characters emerge from darkness, Scene 02 opens the lids and constricts the pupil), and `eyeBehaviour.ts` runs per frame once Scene 03 starts (gaze tracking with anatomical limits, idle gaze drift when the pointer is still, random blinks every 3–7 s, slow pupil oscillation). Both write plain numbers into the eye's state object, which is applied to the meshes once per frame.

The zoom-to-tunnel transition (Scenes 04–05) has no cut. The pupil is a real hole in the eyeball shader, so the tunnel behind it shows through as the pupil dilates; by the time the camera reaches the cornea the hole fills the frame and the eye is hidden without any visible change. A radial warp in the ASCII shader stretches the characters outward during the approach. The tunnel (`src/scenes/tunnel.ts`) is a field of short line segments along the view axis, so each one projects as a radial streak; motion, twist and streak length run in the vertex shader. A click, tap, scroll or key press during Scene 03 skips ahead to the zoom.

The cosmic reveal (`src/scenes/cosmos.ts`) is three additive objects sharing one set of uniforms: a star shell with per-star twinkle, a nebula plane with a procedural noise shader (icy-blue filaments, violet core), and a dust field in which every grain owns a point on a heart curve and drifts to it as the timeline's form value rises, then breathes. The tunnel slows and fades while these fade in, so there is no cut. After the heart has formed the scene holds and drifts; a click, tap or key restarts the experience from darkness.

Known limitation: the lids have no surrounding skin, so the closed eye reads as a faint disc outline rather than a face region. This was the chosen framing.

---

## 📄 Documentation

Refer to the project specification files for detailed requirements:

- `Spec.md` — Product and engineering requirements, milestones, and acceptance criteria.
- `README.md` — Project overview and setup instructions.

---

**The Living Eye — Where code becomes art.**