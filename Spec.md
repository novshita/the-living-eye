# THE LIVING EYE
## Product & Engineering Specification

**Project:** The Living Eye  
**Version:** 1.0  
**Platform:** Browser-based interactive experience  
**Visual Direction:** Cinematic Hybrid ASCII Art  
**Status:** Ready for implementation planning

---

# 1. PROJECT OVERVIEW

The Living Eye is a cinematic, browser-based ASCII art experience that transforms a realistic human eye into a gateway to a cosmic universe.

The experience begins in darkness. A realistic human eye gradually emerges, opens, and subtly responds to the viewer. The camera then moves towards the pupil, transitioning through an immersive visual tunnel before revealing a cosmic environment.

The entire experience must use ASCII character-based rendering as its primary visual presentation.

The goal is to create an artistic, technically sophisticated experience that combines creative coding, 3D rendering, procedural animation, and visual storytelling.

This is not a conventional website or dashboard. It should feel like a short interactive cinematic film.

# 2. PRODUCT VISION

The experience should communicate mystery, curiosity, depth, and discovery.

## Core principles

- Cinematic storytelling rather than conventional website navigation.
- Realistic eye anatomy with subtle futuristic elements.
- ASCII characters as the primary visual medium.
- Smooth and continuous scene transitions.
- Minimal interface elements.
- Restrained colour usage.
- Natural movement rather than robotic animation.
- High visual quality without sacrificing performance.

# 3. VISUAL DIRECTION

## 3.1 Eye appearance

Use a realistic human eye with subtle futuristic details.

Required visual characteristics:

- Anatomically recognisable eyeball.
- Detailed iris with visible radial patterns.
- Natural pupil.
- Realistic upper and lower eyelids.
- Subtle corneal reflections.
- Fine lighting variations.
- Small, restrained digital particles.

Avoid exaggerated sci-fi aesthetics, excessive neon, cartoon anatomy, or overly artificial glowing effects.

## 3.2 ASCII rendering

The visible eye and subsequent environment must be represented using ASCII characters.

Use a brightness-based character mapping system.

Initial character palette:

` .,:;irsXA253hMHGS#9B&@`

Character selection must be based on luminance.

Requirements:

- Dark regions use sparse characters.
- Midtones use medium-density characters.
- Bright regions use dense characters.
- Character spacing must preserve visual proportions.
- Character resolution must be adjustable.
- Support subtle blue-white and violet highlights.
- Avoid excessive flickering.
- Preserve eye anatomy and iris detail.

ASCII rendering must be a genuine rendering process, not a static image with text placed over it.

## 3.3 Colour palette

Primary:
- Deep black
- Charcoal
- Soft white
- Cool grey

Accent:
- Icy blue
- Muted violet

Colour should remain restrained during the eye sequence and become slightly richer during the cosmic reveal.

# 4. EXPERIENCE FLOW

The experience must contain six cinematic scenes.

## Scene 01 — Awakening

Initial state:
- Completely dark screen.
- No visible conventional interface.
- Subtle ambient atmosphere.

Animation:
- Small ASCII characters gradually appear.
- Character density increases.
- The outline of a closed human eye becomes visible.

Transition:
- Eye slowly begins opening.

## Scene 02 — The Eye Opens

Visual:
- Realistic eye anatomy.
- Detailed iris and pupil.
- ASCII rendering applied across the visible eye.

Animation:
- Upper and lower eyelids move naturally.
- Iris becomes visible progressively.
- Subtle corneal highlights.
- Natural pupil behaviour.

The eye must not look like a flat image.

## Scene 03 — Looking at You

Interaction:
- Eye responds subtly to mouse movement.
- Eyeball rotation must remain anatomically plausible.
- Movement should use smooth interpolation.
- Cursor tracking should have natural limits.

Animation:
- Occasional blinking.
- Subtle pupil dilation.
- Fine movement in lighting and iris details.

The experience must also work without mouse interaction.

## Scene 04 — The Zoom

Camera:
- Gradually approach the eye.
- Focus on the iris and pupil.
- Maintain a cinematic sense of depth.

Visual effects:
- Iris details become increasingly prominent.
- Character patterns begin stretching.
- Controlled radial distortion.
- Pupil gradually expands.

The zoom must feel like entering the eye rather than simply scaling the image.

## Scene 05 — Entering Another World

Transition:
- Pupil expands to fill the screen.
- Eye geometry gradually disappears.
- ASCII characters transform into particles.
- Particle movement creates a tunnel effect.
- Camera travels through the tunnel.

The transition must be continuous.

Avoid abrupt scene replacement or obvious black-screen cuts.

## Scene 06 — The Cosmic Reveal

Visual:
- Vast cosmic environment.
- Deep-space atmosphere.
- Stars and procedural particles.
- Galaxy or nebula composition.
- Glowing heart-shaped cosmic formation as the final visual.

Animation:
- Particles move organically.
- Nebula has subtle movement.
- Camera slowly travels through the environment.

The cosmic environment must retain the ASCII visual identity.

# 5. TECHNICAL STACK

Use the following stack:

- React
- TypeScript
- Vite
- Three.js
- Custom GLSL shaders
- GSAP for animation timelines
- HTML Canvas where appropriate

Use established libraries where they reduce complexity, but avoid unnecessary dependencies.

## 5.1 Rendering architecture

Implement a modular rendering pipeline:

1. Scene rendering.
2. Offscreen render target.
3. Luminance sampling.
4. Character selection.
5. Character-grid rendering.
6. Final screen composition.

Use GPU-based rendering where appropriate.

Three.js AsciiEffect may be used for an initial proof of concept, but evaluate a custom shader-based renderer for the final experience.

Do not commit to a custom GPU implementation until its visual quality and performance have been validated.

## 5.2 3D eye model

Use a high-quality GLTF/GLB eye asset.

Requirements:
- Realistic anatomy.
- Suitable geometry for close-up camera movement.
- Separate or controllable eyelid geometry.
- Detailed iris and pupil.
- Appropriate materials.
- Optimised polygon count.

Do not assume an arbitrary model supports blinking, pupil dilation, or eye tracking.

Inspect the model before implementing animation.

If the model does not support the required movement, document the limitations and propose alternatives.

Do not fabricate model capabilities.

## 5.3 Animation architecture

Separate animation logic from rendering logic.

Use a central scene controller and timeline-based animation management.

Animation modules should cover:

- Eye opening.
- Blinking.
- Eye tracking.
- Pupil dilation.
- Camera movement.
- Zoom.
- Distortion.
- Particle transition.
- Cosmic reveal.

Animation states must be controllable and reproducible.

# 6. SUGGESTED PROJECT STRUCTURE

the-living-eye/
├── public/
│   ├── models/
│   ├── textures/
│   └── fonts/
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
├── product-spec.md
├── engineering-spec.md
└── package.json

Adjust the structure if there is a technically justified reason.

Do not create unnecessary abstraction or empty placeholder modules.

# 7. PERFORMANCE REQUIREMENTS

- Target 60 FPS on capable desktop hardware.
- Adapt ASCII resolution to available performance.
- Avoid unnecessary per-frame CPU operations.
- Use GPU acceleration where appropriate.
- Dispose of unused textures, geometries and materials.
- Avoid memory leaks.
- Support window resizing.
- Account for device pixel ratio.
- Provide a reduced-motion experience.
- Provide graceful handling when WebGL is unavailable.

Do not claim performance targets have been achieved without testing.

# 8. RESPONSIVENESS

Primary target:
- Desktop and laptop browsers.

Secondary target:
- Tablets and mobile devices.

On smaller screens:
- Adjust ASCII grid density.
- Reduce expensive effects.
- Adapt camera framing.
- Support touch or automatic eye movement.
- Preserve the main cinematic storyline.

# 9. IMPLEMENTATION MILESTONES

Implement in the following order.

## Milestone 1 — Foundation
- Initialise React, TypeScript and Vite.
- Configure Three.js.
- Create scene, camera and renderer.
- Establish the full-screen experience.
- Validate basic rendering.

## Milestone 2 — ASCII Engine
- Implement character mapping.
- Implement luminance sampling.
- Establish adjustable grid resolution.
- Test character spacing and visual fidelity.
- Benchmark performance.

## Milestone 3 — Eye Integration
- Select and inspect the 3D eye model.
- Integrate the model.
- Implement lighting.
- Apply ASCII rendering.
- Validate anatomy and visual quality.

## Milestone 4 — Eye Animation
- Opening animation.
- Blinking.
- Eye tracking.
- Pupil behaviour.
- Smooth movement.

## Milestone 5 — Cinematic Transition
- Camera zoom.
- Iris distortion.
- Pupil expansion.
- Particle conversion.
- Tunnel movement.

## Milestone 6 — Cosmic Environment
- Procedural particles.
- Galaxy or nebula environment.
- Cosmic reveal.
- Final animation polish.

## Milestone 7 — Optimisation
- Performance profiling.
- Responsive adjustments.
- Accessibility.
- Browser testing.
- Deployment preparation.

# 10. ACCEPTANCE CRITERIA

The project is not complete until the following are verified.

1. The experience begins in darkness and reveals the eye gradually.
2. Eye anatomy remains recognisable after ASCII conversion.
3. Character density follows image brightness.
4. The eye opens and blinks naturally.
5. Cursor tracking is smooth and anatomically constrained.
6. The camera zoom is continuous.
7. The pupil-to-space transition has no abrupt scene cut.
8. The cosmic environment is also ASCII-rendered.
9. The final reveal feels cinematic.
10. Rendering performance has been measured.
11. Resizing does not break the experience.
12. Reduced-motion support works.
13. No major console errors or resource leaks remain.

# 11. DEVELOPMENT RULES FOR CLAUDE CODE

Follow these rules throughout implementation:

- Read the entire specification before coding.
- Do not implement all milestones simultaneously.
- Build one milestone at a time.
- Explain significant architectural decisions.
- Do not invent unavailable assets or model capabilities.
- Do not use static images as a substitute for required animated scenes.
- Do not use an ordinary video as a substitute for the real-time ASCII rendering engine.
- Keep rendering, scene management and animation logic modular.
- Avoid unnecessary dependencies.
- Do not silently change the visual direction.
- Do not mark milestones complete without testing.
- Document known limitations and technical trade-offs.
- Maintain a README with setup and execution instructions.

# 12. HUMAN REVIEW CHECKPOINTS

Pause and request human review at these stages:

1. Eye model selection and anatomy.
2. Initial ASCII rendering quality.
3. Eye appearance, lighting and character density.
4. Eye animation and movement.
5. Pupil zoom and transition design.
6. Cosmic environment visual direction.
7. Final cinematic experience.

Do not proceed past a visual review checkpoint until approval is received.

# 13. DEFINITION OF SUCCESS

The final experience should make viewers feel that they are witnessing a living, realistic eye constructed from ASCII characters.

The transition into space should feel like entering another dimension.

The project should demonstrate:
- Creative programming.
- 3D rendering.
- Real-time ASCII conversion.
- Shader development.
- Animation engineering.
- Visual storytelling.
- Performance optimisation.

The result must be a technically sound, visually polished, interactive browser experience.

**Core objective: Make the viewer forget that they are looking at ASCII characters until they look closely.**