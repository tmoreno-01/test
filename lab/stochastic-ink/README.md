# Stochastic Ink — LifeAfterLogic Lab

A standalone WebGPU audiovisual particle experiment at:

https://tmoreno-01.github.io/test/lab/stochastic-ink/

This is an independent experiment in the test repository. It does not modify the live LifeAfterLogic website.

## Visual system

The renderer combines three GPU layers:

1. **3D particle advection** — particles move through a time-varying 3D curl field and are projected through a slowly moving camera.
2. **Coherent filament families** — particles are seeded in groups of 64 with shared family parameters, creating bundles of hairline strands, wider translucent membranes and short-lived dense core particles.
3. **Ink field and feedback** — a domain-warped field adds the dark nucleus, branching ridges, long tendrils and diffuse wash. A persistent feedback buffer lets the structure leave soft trails.

The intent is to approach the reference's fibrous, interconnected ink cloud rather than a conventional audio-reactive particle spray.

## Audio

1. Drop an MP3 onto the Audio Input area, or click it to choose a local file.
2. Press **Play audio**.
3. Low frequencies influence the core and radial pressure; mids affect flow distortion; high frequencies affect fine detail; transients add short impulses.
4. Audio is analysed locally using the Web Audio API. Files are not uploaded.

## Controls

- **Filament / Bloom / Tangle** presets establish different starting forms.
- Particle population, filament density, flow distortion, radial spread, core density, filament detail, ink diffusion, trail persistence and audio influence can be adjusted live.
- Output ratios: 9:16, 1:1 and 16:9.
- Preview and 1080-class high resolution.
- **Save still** exports a PNG.
- **Start recording** captures the canvas at up to 60fps and includes the audio track when audio is playing. Browser support determines MP4 or WebM output.

## Requirements and notes

- WebGPU is required. Current Chrome or Edge with hardware acceleration is recommended.
- The simulation and audio analysis run locally in the browser.
- The high-resolution option increases GPU load. Start with Preview while tuning the form.
- This is a live generative system, not a pre-rendered clip or a guaranteed seamless-loop renderer.
