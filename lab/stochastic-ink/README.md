# Stochastic Ink — LifeAfterLogic Lab

A standalone WebGPU audiovisual particle experiment. This project lives under `/lab/stochastic-ink/` and does not modify the test site's existing homepage or other experiments.

## Open

https://tmoreno-01.github.io/test/lab/stochastic-ink/

## Use

1. Open the page in a current WebGPU-capable browser (Chrome or Edge recommended).
2. Drop an MP3 onto the Audio Input area, or click it to choose a file.
3. Press **Play audio**. The local audio file is analysed with the Web Audio API; low, mid and high frequency energy influences expansion, turbulence and filament width.
4. Adjust particle population, field turbulence, rotational force, radial expansion and trail persistence.
5. Choose 9:16, 1:1 or 16:9. Choose Preview or High output resolution.
6. Press **Start recording** to capture the live canvas at 30fps. If a track is playing, its audio is included. Press **Stop & download** to save the capture.

## Notes

- The simulation and audio analysis run locally in the browser. Audio files are not uploaded.
- The GPU simulation uses a compute shader, a persistent trail buffer and instanced line segments.
- MediaRecorder output depends on browser support. Chrome will usually produce WebM; Safari may support MP4.
- This first pass is a real-time capture workflow, not a guaranteed mathematically seamless loop renderer. We can add deterministic loop rendering once the visual behaviour is tuned.
- WebGPU is required. If the browser does not expose `navigator.gpu`, try an up-to-date Chrome/Edge build with hardware acceleration enabled.
