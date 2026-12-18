# Gloamwood

A 3D co-op survival game in the browser. You are a goblin the size of an acorn in a giant dark forest, and the trolls are the size of a house.

**Play: https://jneumark30-sys.github.io/gloamwood/**

## Playing with friends

1. Everyone opens the game.
2. One player presses **Make a Party** and sends the others the 5-letter code, or presses **Copy invite link** and sends that.
3. The others type the code and press **Join** (or just open the link).
4. Everyone presses **Enter the forest**.

Or press **Quick Match** to share a public forest with whoever else is looking. Everyone in a party shares one forest: the same trees, the same trolls, the same night.

## How to survive

Gather twigs, pebbles, moss, mushrooms and amber resin. Craft a torch before dark. Build a campfire: trolls will not step near fire. Trolls see you from far away, so sneak in tall grass, ferns or under mushroom caps to vanish. Tree trunks block their sight. Find the 5 ember seeds.

## Controls

- **Keyboard and mouse:** WASD move, Shift run, drag the mouse to look, Space jump, C sneak, E gather, F torch, Q throw, B craft and build, R rotate, click to place.
- **Phones and tablets:** left thumb moves (push to the edge to run), right thumb looks around, tap pack items to eat.

## Running it yourself

Serve the folder with any static server, for example `npx serve .`, and open the page. Opening `index.html` straight from disk will not work, because browsers block module loading from files.

Parties use Supabase Realtime (`config.js` holds the project's publishable key, which is meant to be public). Add `?net=local` to the address to link tabs of one browser instead, for testing.

## Credits

Built with [three.js](https://threejs.org/) and [supabase-js](https://github.com/supabase/supabase-js), both MIT licensed (see `LICENSES.md`). All characters, textures and models are made in code; there are no image files.
