# solaris
An interactive, scientifically accurate 3D solar system explorer.

[Launch Solaris](https://mattias12.github.io/solaris/)

Drag to orbit, scroll or pinch to zoom, and select a body to rotate its surface. The opening date (30 April 2035 UTC) separates the planets visually. Choose Today for current positions. Use the speed control for forward and reverse playback.

Solaris solves Kepler’s equation using [JPL’s approximate orbital elements](https://ssd.jpl.nasa.gov/planets/approx_pos.html) for 1800–2050. It approximates dynamical time with UTC and Earth with the Earth–Moon barycenter. The orthographic 3D view exaggerates radii and scales each orbit independently unless true orbital distances are selected. The asteroid belt, rings, illumination and surface orientations are illustrative. This model is for exploration, unsuitable for navigation.

Surface textures from [Solar System Scope](https://www.solarsystemscope.com/textures/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), resized, color adjusted and shaded, with Earth's clouds composited.

Serve locally with `python3 -m http.server 8080` and visit http://localhost:8080. No build step or external runtime dependencies.
