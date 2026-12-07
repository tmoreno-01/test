# Afterimage — LifeAfterLogic Lab

A browser-based Gaussian memory experiment at:

https://tmoreno-01.github.io/test/lab/afterimage/

## Concept

A Gaussian specimen leaves traces of the forms it previously occupied. The original stays visible while delayed copies separate, drift, deform and fragment. Each echo is the same underlying Gaussian source evaluated at a different point in time.

## Use

1. Open the Lab page. A sample Gaussian butterfly loads automatically so the effect can be explored immediately.
2. Drop an X-Splat export such as `gaussians_rgb.ply` onto the Specimen area, or click it to choose a local file.
3. Adjust ghost count, spatial separation, memory delay, temporal drift, form distortion, fragmentation, opacity and decay.
4. Orbit with the mouse or trackpad. Use the capture controls to save a still or record the canvas.

Supported formats: `.ply`, `.spz`, `.splat`, and `.ksplat`.

## Technical notes

- Three.js 0.180 and Spark 2.4.0 render the Gaussian splats locally in the browser using WebGL.
- Ghost meshes share one decoded Gaussian source; they do not duplicate the underlying file data.
- Each echo has its own time, phase, opacity, colour and GPU-side deformation modifier.
- Local files are read in-browser and are not uploaded to a server.
- Preview and 1080-class output sizes are available. Recording format depends on browser support.

## Licensing

The built-in butterfly is a demonstration asset loaded from the Spark project. X-Splat outputs are not bundled with this experiment. X-Splat's software and released model/data assets carry research/evaluation and non-commercial restrictions; check the upstream licence and dataset terms before using or redistributing any X-Splat-derived material.

References:
- [X-Splat project and code](https://github.com/zezeaaa/X-Splat)
- [Spark Gaussian renderer](https://github.com/sparkjsdev/spark)
