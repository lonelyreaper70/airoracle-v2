# AirOracle V2

**3D Aerospace CFD Simulation Workbench** — experimental, under development.

AirOracle V2 is a fresh successor to AirOracle V1. V1 remains separate and untouched.

## Geometry workspace

- Import binary or ASCII STL files from the device, or drag and drop them into the viewport.
- Orbit, pan, and zoom the 3D model.
- Fit or reset the camera.
- Toggle wireframe, grid, and axes.
- Inspect triangle and vertex counts plus raw X, Y, and Z dimensions.

STL files are parsed locally in the browser and are not uploaded by this viewer. STL does not reliably encode physical units, so displayed dimensions are raw model units.

## Wind Tunnel setup

- Adjustable inlet speed: 1–120 m/s.
- Adjustable angle of attack: -15° to +20°.
- 3D tunnel-domain wireframe and inlet-direction guide around the imported STL.

The tunnel view is a setup preview; it is not itself a flow solution.

## CFD engine — experimental first implementation

AirOracle V2 now includes a browser-side, 3D D3Q19 single-relaxation-time lattice-Boltzmann solver in `cfd-worker.js`.

- Voxelizes the imported STL into a coarse Cartesian grid.
- Computes a 3D velocity field using lattice-Boltzmann streaming and BGK collision.
- Applies an inlet velocity condition, pressure-reference outlet, and bounce-back no-slip boundaries.
- Displays a velocity-magnitude field and pressure coefficient (Cp) field.
- Integrates basic 3D streamlines through the computed velocity field.
- Runs in a Web Worker so the interface remains responsive.

**Current solver limits:** fixed 44 × 28 × 28 grid, 850 iterations, simplified boundary conditions, coarse STL voxelization, and a low-Mach incompressible approximation. The first implementation does not calculate validated lift/drag coefficients, wall shear, turbulence, or mesh-convergence studies. It does not yet expose a convergence-based stopping criterion or adaptive meshing.

Use a closed, watertight STL with a sensible orientation and confirm the model units before running. Results are for learning and qualitative exploration only; they are not validated engineering predictions and must not be used to certify or release an aircraft design.

## Roadmap

1. Geometry: STL inspection.
2. Wind Tunnel: simulation domain and flow conditions.
3. CFD: improve voxelization, solver stability, convergence monitoring, force integration, and validation against benchmark cases.

## Deployment

This is a static HTML application. Import the repository into Vercel with no build command or framework preset required. Three.js modules are loaded from jsDelivr at runtime. The CFD solver is a local JavaScript Web Worker and requires no server-side compute service.

## Project

AutoMagika Industries · AirOracle V2
