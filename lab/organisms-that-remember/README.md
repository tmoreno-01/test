# Organisms That Remember — LifeAfterLogic Lab / 002

A browser-based artificial-life experiment using a compact neural cellular automaton rule coupled to three interacting reaction-diffusion populations.

## Open

https://tmoreno-01.github.io/test/lab/organisms-that-remember/

## System

- Three coupled species: Filament, Mineral and Pigment.
- A local WebGPU simulation on a 160 × 120 cellular field.
- A 34 → 64 → 6 neural update network with 2,632 parameters (including two global rule values).
- Each cell carries three activator/inhibitor pairs, a nutrient value and an age trace.
- Cross-species chemistry allows territories to exchange influence where they overlap.
- The rule genome can be mutated during a run; new generations begin from three separate seed colonies.
- Built-in visual-memory profiles or a locally analysed image imprint modify the compact memory code and palette. Uploaded images are not sent anywhere and are not used as textures.

## Controls

- **Old paintings / Mineral forms / Botanical / Architecture** switch the visual memory profile.
- **Imprint a local image** extracts hue, contrast, edge density and saturation in the browser.
- **Growth pressure**, **Cross-species exchange** and **Neural influence** tune the coupled system.
- **Mutate rule** perturbs a small subset of the current genome.
- **New generation** creates a fresh seed field and genome.
- Toggle individual species, save a PNG or record a WebM capture.

## Requirements

WebGPU is required. Use a recent Chrome or Edge build with hardware acceleration enabled. The simulation and image analysis run locally in the browser.
