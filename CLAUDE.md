# Gloamwood

Browser 3D co-op survival game. You are a tiny goblin in a giant dark forest; giant trolls hunt you. (v1 and v2 had gnomes; v3 swapped the player to goblins.) Inspired by clips of Trollheim: Gnomes, but with original characters, names and art (do not copy that game's designs or assets).

## Layout

- This repository is the live site: GitHub Pages serves `main` at https://jneumark30-sys.github.io/gloamwood/. A push to `main` goes live for every player within a minute or two. The development copy is `games/gloamwood/` in jneumark30-sys/Basic-coder; keep the two in step.
- `README.md` is for players. `LICENSES.md` holds the three.js and supabase-js licences. `.nojekyll` stops GitHub Pages from running Jekyll.
- `index.html` is the whole game: HTML, CSS and one ES module script. No build step for the game itself.
- `vendor/three-gloam.min.js` is three.js 0.187.0 plus the addons the game uses (EffectComposer, bloom, output and shader passes, BufferGeometryUtils), bundled into one file so the game needs no CDN. The import map at the top points `three` and each addon path at it. Its source and rebuild command are in `vendor/three-entry.js`: add an addon there and to the import map.
- `supabase.js` (supabase-js 2.57.4, the same file Cage Fighter ships) and `config.js` (the Supabase URL and publishable key) are only loaded when someone uses a party, never inside Claude.
- Run it with any static server, for example `npx serve .`, then open the page. Opening the file directly will not work because of module loading.
- The Claude artifact is published from files: `index.html` and `vendor/three-gloam.min.js`.

## Gameplay (v1)

- Seeded world (`mulberry32(90210)`) so every player generates the same forest. Terrain height is the analytic function `H(x, z)`, used by gameplay. The ground mesh adds visual hummocks (see Graphics).
- Player: touch joystick plus drag-look, or WASD and mouse. Sprint, sneak, jump, stamina.
- Stealth: `P.vis` (how visible you are) and `P.noise`. Cover zones (grass thickets, ferns, mushroom caps, roofs) hide a sneaking goblin. Tree trunks block troll line of sight (`losBlocked`).
- Trolls: 3, state machine `WANDER / ALERT / CHASE / SWING / SEARCH` in `trollAI`. They will not walk within 11 units of a campfire.
- Gathering (instanced resource meshes that respawn), crafting (torch, moss cloak, pebble sling), building on a 1.5-unit grid (wall, floor, roof, campfire, bed).
- Survival: health, food, warmth; day/night cycle of 420 s with night starting at phase 0.62.
- Goal: find 5 ember seeds.
- Saves to `localStorage` under `gloamwood-save-v1`.

## Co-op

Everything syncs through presence: name, colour, position, flags, own building pieces, embers, noise events, and from the host the trolls and the clock. The peer with the lowest id is host and simulates trolls and time of day. `initNet` / `applyPeers` / `netTick` talk to a `room` object and do not care where it comes from:

- **Inside Claude** (artifact): the `room` capability (`window.claude.use('room')`). Everyone with the page open shares one forest. The menu shows the old co-op note (`#coopNote`).
- **Anywhere else** (GitHub Pages, a local server): parties, like Cage Fighter. The menu's "Play with friends" box (`#party`) offers Make a Party (a five-letter code from `ACDEFHJKLMNPQRTWXY3479`, no look-alike characters), Join with a code, Quick Match (public rooms `pub-1` to `pub-12`, up to 6 goblins each), Copy invite link (`?party=CODE`, which joins on load) and Leave. `openParty(name)` returns an object shaped like `room` (`peers`, `presence`, `connected`, `onPeers`, plus `count` and `leave`), so the co-op code is unchanged.
  - Transport: Supabase Realtime on the same project as Cage Fighter, channel `gloam1:party-CODE` or `gloam1:pub-N`. Supabase presence only lists who is in the channel (key = peer id). State goes as broadcast event `m` with `{ t: 's', from, full, d }`, where `d` holds only the presence fields that changed. At most about 5 a second, nothing while a goblin stands still, and the whole presence when someone arrives and every 15 s.
  - Peer ids start with the join time in base 36, so "lowest id is host" makes the first goblin in the party the host until they leave.
  - Anyone can join a party, so incoming messages are checked: known presence fields only, 12 KB cap, members only. `applyPeers` already clamps every value.
  - Supabase's free plan limits realtime messages, and the limit is shared with Cage Fighter. Keep the send rate low.
  - `?net=local` swaps Supabase for a BroadcastChannel between tabs of one browser, for testing. Parties were also tested on the real Supabase server with two separate browser contexts: join by code, seeing each other, movement, host choice and leaving all worked.

## Graphics (v2 overhaul, done)

All visual; gameplay, the world seed, saves and the presence format are unchanged.

- **Rendering**: `MeshStandardMaterial` everywhere, ACES tone mapping. Sun shadow (`PCFShadowMap` with `shadow.radius`) follows the player, snapped to shadow texels so edges do not crawl. `EffectComposer`: `RenderPass` → `UnrealBloomPass` (threshold 1.0, so only HDR things bloom: flames, troll eyes, resin, embers, glowcaps) → `OutputPass` → `GRADE` shader pass (split tone, soft S-curve, vignette, grain).
- **Quality tiers** in `TIERS` (low / medium / high): pixel ratio, shadow map size, post on or off, MSAA plus alpha-to-coverage, grass and decor density, bloom resolution, light shafts and dust. The menu has a Graphics picker saved as `gloamwood-gfx`. Auto starts at high on desktop and medium on touch, then `perfTick` drops a step if fps stays low (under 42 on high, under 28 on medium). `applyTier(name)` rebuilds the composer. `window.__game.gfx('low')` switches from the console.
- **Shader patching**: `enh(material, options)` hooks `onBeforeCompile` to add height fog with sun in-scattering, triplanar detail with derivative bump, moss on upward faces (world or object space), wind sway, near-camera dither fade for plants, and custom hooks. It sets `customProgramCacheKey` so different patch sets never share a program.
- **Textures**: all procedural on canvas at load, with normal maps derived from height (`BARK`, `MOSS`, `LITTER`, `ROCK`, `TSKIN`, `FELT`, `HAIR`, `PLANK`, `TWIG`, `THATCH`, `GRASS`, `FROND`, `LEAVES`, `NEEDLE`, `FLOWER` and more). No image files.
- **Randomness**: the world seed `R` is only used in the same calls, in the same order, as v1. New things use their own generators: `RL` (31337) for fallen logs and saplings, which collide and so must match for every player; `RD` (4471) for purely visual dressing; textures seed their own. Grass draws the same `R()` values on every device. v1 drew fewer on phones, so phones got a different world from desktops. They now match, which moved resources and embers for phone players.
- **Hummocks**: `hum(x, z)` adds up to ±0.5 of visual bumps. `GY(x, z) = H + hum` is used only for rendering (ground mesh, player, trolls, props, fires, beds). Physics and saves still use `H`.
- **Forest dressing**: crossed-quad grass tufts, ferns, fallen logs with collision circles, pine saplings (thin collision), a far ring of cheap trunks (`TGLO`), branch stubs, a high needle canopy that casts dappled shadow, white flowers, leaf litter, glowcaps, light shafts (billboards around the sun axis that fade when the camera is near) and dust motes that wrap around the camera.
- **Characters**: the player is a goblin (v3): a warty green head built with `blob()`, big flat pointed ears, a long hooked nose, yellow slit-pupil eyes under heavy lids, a fanged grin, long skinny arms with three claws, big pointed feet, a ragged tunic with a jagged hem, and a hood with a drooping tail. The colour picked on the menu tints the hood (`hatM`, still in `HATS`). The leaf cloak shows with `setCloak(g, on)`. The builder is still called `makeGnome` and the animation `animGnome`, so the copied gameplay code did not change. The default name is `Goblin`; old saves named `Gnome` are treated as unnamed. Trolls are shrink-wrapped SDF blobs (`blob()`), with tusks, tail, moss tufts, and a sapling, ferns and mushrooms on the hump. Same `userData` joints as v1, so the animation code is unchanged.
- **Fire**: `makeFlame` (three additive noise-flame quads billboarded around world up, plus a glow sprite) and `makeSparks` (GPU-animated points). Used for the torch and campfires.
- **Camera**: over the right shoulder, 4.6 units back by default (wheel 2.5 to 11). It pulls in instead of clipping a trunk.
- **HUD**: thin bars, pill chips, blurred panels. All v1 element IDs are kept.

## Ideas for later

- Real rigged GLB models (for example from Meshy) for the goblin and trolls, loaded with `GLTFLoader`.
- Trolls: keep them original. The user asked for trolls exactly like the Trollheim video; that was declined (another game's designs). Change them by described features instead.
- A Graphics option inside the in-game menu, not only on the start screen.
- Instanced LOD for grass, so high can show more grass without the cost.
