# Gloamwood

A 3D co-op survival game in the browser. You are a goblin-gnome the size of an acorn in a giant dark forest, and the trolls are the size of a house.

**Play: https://jneumark30-sys.github.io/gloamwood/**

## Playing with friends

1. Everyone opens the game.
2. One player presses **Make a Party** and sends the others the 5-letter code, or presses **Copy invite link** and sends that.
3. The others type the code and press **Join** (or just open the link).
4. Everyone presses **Enter the forest**.

Or press **Quick Match** to share a public forest with whoever else is looking. Everyone in a party shares one forest: the same trees, the same trolls, the same night.

## How to survive

Gather twigs, pebbles, moss, mushrooms and amber resin. Craft a torch before dark. Build a campfire: trolls will not step near fire. Open **Craft** and pick **Goblin hut** to build a whole hut (floor, walls, roof and bed) in one go; under its roof the trolls cannot see you. Sneak in tall grass, ferns or under mushroom caps to vanish. Tree trunks block their sight.

If a troll hunts you, you have choices. Climb one of the great trees (press Use by its trunk): high up, the trolls cannot see you. Or swim across the river: trolls will not cross running water. They also give up after a while.

The wood has old places to find: **Emberhollow**, a goblin village by the river with a bridge, a trader's cart and goblins to talk to; **the Elder Stones**; **the Hollow Tower**; and **the Bone Ford**. Climb high to spot them; the compass at the top of the screen points the way. Find the 5 ember seeds.

## Controls

- **Keyboard and mouse:** WASD move, Shift run, drag the mouse to look, Space jump (or let go when climbing), C sneak, E gather, talk or climb (W/S up and down, A/D round the trunk), F torch, Q throw, B craft and build, R rotate, click to place.
- **Phones and tablets:** left thumb moves (push to the edge to run), right thumb looks around, tap pack items to eat, tap **Use** by a great tree to climb.

## Running it yourself

Serve the folder with any static server, for example `npx serve .`, and open the page. Opening `index.html` straight from disk will not work, because browsers block module loading from files.

Parties use Supabase Realtime (`config.js` holds the project's publishable key, which is meant to be public). Add `?net=local` to the address to link tabs of one browser instead, for testing.

## Credits

Built with [three.js](https://threejs.org/) and [supabase-js](https://github.com/supabase/supabase-js), both MIT licensed (see `LICENSES.md`). All characters, textures and models are made in code; there are no image files. The goblin-gnome's look is after [Purple Goblin](https://sketchfab.com/3d-models/purple-goblin-bd7bb8b1b3884ade999281eb67dd00d7) by dungdao ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), rebuilt in code and crossed with a gnome (a pointed hat and a beard).
