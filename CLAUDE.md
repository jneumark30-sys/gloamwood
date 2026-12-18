# Gloamwood

Browser 3D co-op survival game. You are a tiny goblin in a giant dark forest; giant trolls hunt you. (v1 and v2 had gnomes; v3 swapped the player to goblins; v4 added the river, places, climbing, huts and calmer trolls; v5 made the player a goblin-gnome.) Inspired by clips of Trollheim: Gnomes, but with original characters, names and art (do not copy that game's designs or assets).

## Layout

- This repository is the live site: GitHub Pages serves `main` at https://jneumark30-sys.github.io/gloamwood/. A push to `main` goes live for every player within a minute or two. The development copy is `games/gloamwood/` in jneumark30-sys/Basic-coder; keep the two in step.
- `README.md` is for players. `LICENSES.md` holds the three.js and supabase-js licences. `.nojekyll` stops GitHub Pages from running Jekyll.
- `index.html` is the whole game: HTML, CSS and one ES module script. No build step for the game itself.
- `vendor/three-gloam.min.js` is three.js 0.187.0 plus the addons the game uses (EffectComposer, bloom, output and shader passes, BufferGeometryUtils), bundled into one file so the game needs no CDN. The import map at the top points `three` and each addon path at it. Its source and rebuild command are in `vendor/three-entry.js`: add an addon there and to the import map.
- `supabase.js` (supabase-js 2.57.4, the same file Cage Fighter ships) and `config.js` (the Supabase URL and publishable key) are only loaded when someone uses a party, never inside Claude.
- Run it with any static server, for example `npx serve .`, then open the page. Opening the file directly will not work because of module loading.
- The Claude artifact is published from files: `index.html` and `vendor/three-gloam.min.js`.

## Gameplay (v1)

- Seeded world (`mulberry32(90210)`) so every player generates the same forest. Terrain height is the analytic function `H(x, z)` (since v4, the old `H0` with the river carved in), used by gameplay. The ground mesh adds visual hummocks (see Graphics).
- Player: touch joystick plus drag-look, or WASD and mouse. Sprint, sneak, jump, stamina.
- Stealth: `P.vis` (how visible you are) and `P.noise`. Cover zones (grass thickets, ferns, mushroom caps, roofs) hide a sneaking goblin. Tree trunks block troll line of sight (`losBlocked`).
- Trolls: 3, state machine `WANDER / ALERT / CHASE / SWING / SEARCH` in `trollAI`. They will not walk within 11 units of a campfire. (v4 made them calmer; see The lands.)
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
- **Characters**: the player is a goblin-gnome (v5, asked for by the user: "more of a goblin gnome like this, combine the two", with the uploaded model "Purple Goblin" by dungdao, Sketchfab, CC BY 4.0, as the reference). No file from that model is shipped: it is rebuilt in code in `p4_chars.js` and credited on the menu, in the README and in `LICENSES.md`. Goblin side: two-tone skin (purple `SKIN_A`, pale green `SKIN_B` on the face below the eyes and the belly; `tint()` writes vertex colours, so `gM.skin` has `vertexColors`), a huge mauve bulbous nose, a wide grin with peg teeth, batwing ears (`ExtrudeGeometry` from a `Shape`, bent and swept back) with pale insides, beady yellow slit-pupil eyes under heavy lids, little horns poking through the hat, a pot belly with a navel, a leather vest and loincloth, shoulder pads, bandaged forearms, three claws, knobbly knees and sandals with toes. Gnome side: a tall floppy felt hat in the player's colour (`hatM`, still from `HATS`) with a leather band, and a wispy grey goatee. Parts that share a material are merged (`GN.skin`, `GN.dark`, `GN.cloth`, ...) so a goblin is about 20 draw calls; the village shows five and a party up to six more. The leaf cloak shows with `setCloak(g, on)` (vest colour `VEST`). The builder is still called `makeGnome` and the animation `animGnome`, with the same `userData` joints, so the gameplay code did not change. The default name is `Goblin`; old saves named `Gnome` are treated as unnamed. (v3 had a green goblin with a hood.) Trolls are shrink-wrapped SDF blobs (`blob()`), with tusks, tail, moss tufts, and a sapling, ferns and mushrooms on the hump. Same `userData` joints as v1, so the animation code is unchanged.
- **Fire**: `makeFlame` (three additive noise-flame quads billboarded around world up, plus a glow sprite) and `makeSparks` (GPU-animated points). Used for the torch and campfires.
- **Camera**: over the right shoulder, 4.6 units back by default (wheel 2.5 to 11). It pulls in instead of clipping a trunk.
- **HUD**: thin bars, pill chips, blurred panels. All v1 element IDs are kept.

## The lands (v4)

The user asked for calmer trolls, a darker mood, easier homes, civilisations to find, rivers and climbable trees. These change gameplay on purpose. Co-op and saves still work: the world is still the same for every player, presence only gained two flag bits, and the save only gained a field.

- **River** (`p0`, inserted right after `H0` in the script): a river winds north to south through the east of the wood, along `rivX(z)`. `H0` is the old terrain. `H` carves the channel into it, so the ground mesh, physics and every player agree. `rivS(x, z)` is the signed distance across the flow, `waterY(z)` the water level (a smoothed table of the banks), and `waterDepth`, `inRiver`, `dry`. Scattered things that landed in the river or in a place are pushed out with `away()` / `dry()`, which use no random numbers, so `R` is drawn exactly as before. That moved a few resources, embers and troll spawns compared with v3.
  - Water is one ribbon mesh with a scrolling normal map and a faked sky reflection (the scene has no environment map). Its triangles must face up, or it is culled from above.
  - Wading is slower and swimming slower still. Swimming puts the torch out and chills you at night. Falls faster than `vy -23` hurt, but not into deep water.
  - Trolls will not cross running water. `trollMove` refuses steps toward the centre line, and `newWaypoint` keeps them on their own bank.
- **Places** (`PLACES`, sited by `siteLands()` right after the giant trees, before anything else is scattered):
  - **Emberhollow**, a goblin village: 6 huts, a bonfire and braziers, a well, Grik's cart (`CACHES`, take supplies once per in-game day) and 5 goblins to talk to (`NPCS`). Bram and Wort reveal other places.
  - **A bridge** next to the village. `bridgeZ()` keeps both ends clear of giant trees, and `groundAt()` lets you walk its deck.
  - **The Elder Stones**: a rune circle that trolls will not enter (`WARD_ONLY`).
  - **The Hollow Tower**: you can climb it, and it has a chest.
  - **The Bone Ford**: a troll skeleton by the river.
  - The village fires sit in `WARDS`; `reindexPieces` appends them to `fires`, so they warm you and keep trolls away like campfires.
  - Places are discovered by walking within `r + 12`. They are "seen" by looking out from high in a tree or the tower, or by a goblin telling you. The **compass** (`#compass`) shows the winds, found places (◆), seen places (?) and your bed (⌂).
- **Climbing** (`CLIMBS`: every giant tree plus the tower): Use next to a trunk starts it. W/S go up and down, A/D go round, and Space (Jump on touch) lets go. Climbing uses stamina; tired goblins slide down. Above 9 m trolls cannot see or hear you. Above the `look` height you see the places. The camera keeps clear of the trunk at your height, and you may look around freely. Presence flag `32` means climbing, so others see the climbing pose.
- **Calmer trolls**:
  - Sight is 50 at night and 30 by day (was 72/52), with a narrower view cone. Hearing is 70%.
  - Awareness grows more slowly and fades faster.
  - Chase speed is 9.5 at night and 8 by day (was 13/11.5).
  - A hit does 24 damage (was 42).
  - After each swing a troll catches its breath, and after two swings it gives up for 30 s. A chase longer than 22 s also ends with a 30–35 s rest.
  - New goblins get 45 s of grace, and respawns get 25 s. Presence flag `64` hides them from trolls.
- **Easier homes**:
  - Pieces are cheaper: wall 1 twig, floor 1 twig, roof 1 twig and 1 moss, campfire 2 twigs, 2 pebbles and 1 resin, bed 3 moss.
  - **Goblin hut** (build type 5) places a floor, three walls, a roof and a bed in one go for 5 twigs and 4 moss. `hutParts()` expands it into ordinary pieces (types 0–4), so the save and presence formats are unchanged.
- **Darker look**: colder, darker day fog and sky, deeper dusk, less saturation, a stronger vignette, and mist and wisps over the water at night.
- **Save**: adds `lands: { f: found ids, s: seen ids, c: { cacheId: day taken } }`.

## Ideas for later

- Real rigged GLB models (for example from Meshy) for the goblin and trolls, loaded with `GLTFLoader`.
- Trolls: keep them original. The user asked for trolls exactly like the Trollheim video; that was declined (another game's designs). Change them by described features instead.
- A Graphics option inside the in-game menu, not only on the start screen.
- Instanced LOD for grass, so high can show more grass without the cost.
