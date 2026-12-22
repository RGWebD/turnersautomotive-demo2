# Turner's Automotive: design preview #2

Website redesign preview for Turner's Automotive (Keystone Heights, FL) by RGWebD.
Every page is marked noindex while it is a preview.

- `docs/` is the finished site, served by GitHub Pages.
- `src/data.mjs` holds the facts, services, reviews and towns. `src/build.mjs` turns them into pages.
- `src/js/` holds the 3D parts (three.js, all modelled in code) and page interactions.

Build for the real domain:

    cd src && npm install && npm run build

Build a hidden preview:

    PREVIEW=https://rgwebd.github.io/turnersautomotive-demo2 node src/build.mjs

Page addresses match the current turnersautomotivefl.com, so search listings can carry over at launch.
