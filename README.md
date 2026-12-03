# Henry’s Hand

A single-player historical adventure in TypeScript and HTML Canvas. The seven short episodes follow Henry Frederick Stuart and his household from Scotland in 1603 to Elizabeth’s epilogue in 1612.

## Play
Open dist/index.html in a modern browser, or serve dist/ with any static web server. Select a scene button to interact immediately, tap a person to walk over, or move with the arrow keys / WASD and press E. J opens the household book. Browser-local storage retains progress on the same origin.

## Build
With Node 24+, run `npm run build` to compile the four TypeScript source files into the included browser bundle. The build uses Node’s built-in TypeScript transform. To run the optional strict type check, install the dev dependency with `npm install` and run `npm run check`.

## Source
- src/story.ts contains the campaign, evidence, puzzles and choices.
- src/scenery.ts draws six isometric environments.
- src/sprites.ts builds figures and furniture from horizontal pixel slices, rotates and projects them, and caches rendered poses.
- src/game.ts handles movement, input, the journal, audio and saving.
- dist/ contains the ready-to-play game, including all art. No remote assets or runtime dependencies.

The letters dated 22 June 1607, the Prince Royal, Oberon, and the naming of Henricus are historical anchors. The household dialogue and player choices are fictional scenes based on the Henry’s Hand design book.
