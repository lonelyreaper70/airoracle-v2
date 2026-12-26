# AirOracle V2

**3D Aerospace CFD Simulation Workbench** — experimental, under development.

AirOracle V2 is a fresh successor to AirOracle V1. V1 remains separate and untouched.

## Current milestone: Geometry

The app now includes a browser-based STL inspection workspace:

- Import binary or ASCII STL files from the device, or drag and drop them into the viewport.
- Orbit, pan, and zoom the 3D model.
- Fit or reset the camera.
- Toggle wireframe, grid, and axes.
- Inspect triangle and vertex counts plus raw X, Y, and Z dimensions.

STL files are parsed locally in the browser and are not uploaded by this viewer. STL does not reliably encode physical units, so displayed dimensions are raw model units.

## What is not implemented yet

- Wind-tunnel boundary conditions and airflow setup.
- CFD meshing or solver integration.
- Computed pressure, velocity, or streamline results.

The viewer is not a CFD solver. No simulated airflow or engineering results are currently produced.

## Next milestones

1. Wind Tunnel: define the simulation domain and flow conditions.
2. CFD: integrate a real solver and show computed results with clear solver and convergence information.

## Deployment

This is a static HTML application. Import the repository into Vercel with no build command or framework preset required. Three.js modules are loaded from jsDelivr at runtime.

## Project

AutoMagika Industries · AirOracle V2
