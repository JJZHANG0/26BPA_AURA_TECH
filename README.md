# AURA · The Intelligent Wardrobe

A bilingual English and Simplified Chinese product exhibition built with React, TypeScript, Vite, React Three Fiber, Three.js and GSAP. The cabinet, clothes, footwear, app device and mirror were modeled in Blender 4.3.2 at metric scale. The film, studio stills and catalog images were rendered from those models.

[Open the exhibition on GitHub Pages](https://jjzhang0.github.io/26BPA_AURA_TECH/)

## Open the exhibition

After building the project on macOS, double-click **Start AURA.command** in the project folder to open the production build in your browser. This uses Python 3 and serves the files on a free loopback port. Keep the Terminal window open during the presentation. Press Control-C to stop.

For development, use Node.js 22.12+ with npm and run these commands from the project folder.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To produce and inspect a fresh static build, run `npm run build` followed by `npm run preview`. The build output is `dist/`. The build uses relative URLs and can be served from a project subdirectory. Fonts, textures, models and media are bundled locally.

## Publish to GitHub Pages

Source lives on `main`. GitHub Pages serves the root of the `gh-pages` branch. After committing and pushing an update to `main`, run `npm run build` and `sh scripts/publish-pages.sh` from the project folder. The publishing script copies the static build into a temporary checkout and pushes a new deployment commit.

## Explore

On first visit, choose English or 简体中文. The language control in the navigation and showroom can change that preference without resetting the current outfit. The browser remembers the language on subsequent visits.

1. **Overview** plays a three-second, 24 fps opening film. The camera, light levels and four hinged leaves animate in Blender. Switch among the system, interior and mirror photographs, or choose **Rotate in 3D** for direct manipulation.
2. **Product architecture** opens the optimized assembly in WebGL. Drag to orbit, pinch or use the controls to zoom, open and close the doors, and select a component from the six numbered markers or their keyboard-accessible index. Switch between the original rail and the new womenswear rail. Select a new garment to take its look straight to the fitting room, or touch the mirror surface to open the current look. The virtual glass displays the selected outfit when you return to the cabinet. Reset returns to the full assembly.
3. **Garment identification** scans a selected garment on a three-piece rail and displays its ID, material, location and wear history.
4. **Outfit Studio** offers seven curated outfits, including a ruby satin dress, a leather mini, a rose wrap top and a mineral-blue midi. Each look loads a different assembled GLB, including its footwear. Drag to inspect its construction.
5. **Wardrobe intelligence** combines sample weather, trends and preferences. Changing the occasion updates the recommended outfit and its explanation.
6. **Rediscover** selects an underused piece and reveals a newly assembled look incorporating it.
7. **Ecosystem** connects the wardrobe, companion app and mirror. Browse the app inventory, filter categories, search by name, review recent wears or open a garment record. The mirror offers seven curated previews, garment identification, styling notes and statistics. Mix & match independently switches between two tops and three skirts, giving six rotatable 3D combinations. Three of those combinations also appear in the curated collection.
8. **Closing** returns to the interactive showroom. The same showroom is available from the navigation throughout the site.

## Asset inventory

| Path | Contents |
| --- | --- |
| `blender/AURA_Wardrobe.blend` | Editable cabinet, individual garments, materials, packed textures, studio lights, gallery and camera. Frames 1–22 hold the closed pose. Frame 112 completes the door reveal. |
| `public/models/AURA_Wardrobe.glb` | Detailed assembly including the folding-door animation, approximately 8.6 MB. |
| `public/models/AURA_Wardrobe_LowPoly.glb` | Interactive assembly, approximately 3.94 MB and 99,203 triangles. |
| `public/models/AURA_SmartMirror.glb`, `AURA_Smartphone.glb` | Standalone device assets. |
| `public/models/items/` | 23 individual GLBs. Fifteen garments, a handbag, belt, scarf, storage box, folded knit and three pairs of shoes. Each pair has separate left and right geometry. |
| `public/models/looks/` | Eleven assembled GLBs covering seven curated looks, six mix-and-match combinations (three shared with the curated collection), and one dedicated rediscovery look. |
| `public/textures/` | Cabinet veneer and fabric texture sources. The model exports embed their required textures. |
| `public/images/` | Four studio photographs, the opening film and 34 transparent catalog images under `catalog/`. |

The cabinet is approximately 2.40 m wide, 2.35 m high and 0.65 m deep. In glTF, Y is up and the cabinet faces +Z. The device dock and freestanding mirror extend beyond the cabinet footprint. Animation pivots are named `AURA_LeftDoor`, `AURA_LeftFold`, `AURA_RightDoor` and `AURA_RightFold`. The website drives those pivots with GSAP to support interruptible opening and closing.

## Regenerate the models and renders

Use Blender 4.3.2. The scripts use its bundled Python, bpy, mathutils and NumPy. Run from the project root. If Blender is installed as a macOS application, replace `blender` with its executable, usually `/Applications/Blender.app/Contents/MacOS/Blender`.

```sh
blender -b --factory-startup --python-exit-code 1 -P blender/fashion.py
blender -b --factory-startup --python-exit-code 1 -P blender/generate_wardrobe.py -- --quality low
blender -b --factory-startup --python-exit-code 1 -P blender/generate_wardrobe.py -- --quality high --stills
blender -b --factory-startup --python-exit-code 1 -P blender/render_catalog.py
blender -b blender/AURA_Wardrobe.blend --python-exit-code 1 -P blender/render_opening.py
npm run build
```

The first command builds the individual assets, outfit assemblies and fabric textures. The low-detail pass exports the interactive model and devices. The high-detail pass saves the native source and exports the detailed assembly. `--stills` also renders the four studio cameras. Catalog photography and film generation use Cycles. The opening script reads the saved scene, compresses its door animation to 72 frames and adds a camera push and light cues. It leaves the saved project available for further editing.

## Runtime and demonstration scope

The WebGL scenes use embedded glTF materials, local environment lighting and on-demand rendering. Scenes load as they approach the viewport. Product controls support touch, mouse and keyboard. Reduced-motion preferences skip the film and shorten transitions. Studio and catalog stills provide a fallback when WebGL is unavailable.

Weather, garment identities, inventory, wearing history and recommendations use local demonstration data. The model has authored fabric folds and fixed outfit poses. A physical RFID reader, live forecast service, inference backend and virtual try-on are outside this exhibition. Frame rate depends on viewport size, available GPU and device pixel ratio.
