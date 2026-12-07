# Old Trafford Explorer

An independent browser-based visit to a detailed Blender recreation of Old Trafford. Orbit the ground, choose a stand or pitchside viewpoint, and switch between daylight and floodlights. The seating layout and viewpoints are approximate, not an official seat finder.

The web app runs on GitHub Pages with bundled Three.js and WebGL 2. To run locally, serve this directory with any static HTTP server.

- `model/` contains a web export of the reconstruction and its seat positions, plus renders.
- `viewer.js` controls the camera, lighting and interaction.
- [Three.js license](vendor/THREE-LICENSE.txt)
- Aerial photograph by [Arne Müseler](https://commons.wikimedia.org/wiki/File:Manchester_United_Old_Trafford.jpg), resized, [CC BY-SA 3.0 Germany](https://creativecommons.org/licenses/by-sa/3.0/de/deed.en).
- Terrain and stadium proportions were informed by [Environment Agency LiDAR](https://environment.data.gov.uk/dataset/9ba4d5ac-d596-445a-9056-dae3ddec0178); the app includes further modelling references in About.
