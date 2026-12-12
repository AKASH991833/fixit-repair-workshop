# FIX IT

A calm, satisfying repair game for the browser. Fifteen broken things arrive on the bench; each one asks for a different physical gesture, and the workshop slowly fills up around you.

**Play:** https://akash991833.github.io/fixit-repair-workshop/

## What you do

Every object is broken in its own way, and the repair is the game:

| # | Object | Repair |
|---|--------|--------|
| 1 | Steel wrench | Scrub the rust off with a wire brush |
| 2 | Ceramic mug | Run a bead of glue down the crack and press it shut |
| 3 | Flashlight | Unscrew the tail cap, drop in a fresh battery |
| 4 | Phone screen | Polish the scratches out in circles |
| 5 | Brass bell | Bring the shine back through the tarnish |
| 6 | Headphones | Solder the snapped wire back together |
| 7 | Old radio | Undo four screws, swap the blown fuse |
| 8 | Wall clock | Glue the cracked glass, wind the crown |
| 9 | Radio antenna | Bend three kinks straight |
| 10 | Canvas bag | Run the zip slider back along the teeth |
| 11 | Steel kettle | Tighten the two loose handle bolts |
| 12 | Tin robot | Drop the gear back in, plug the cable in |
| 13 | Music box | Line the three gears up until they mesh |
| 14 | Picture frame | Clear the cloudy glass, glue the split corner |
| 15 | Wooden chair | Tighten four bolts, glue the joint |

Finish one and the next arrives. The lamp gets warmer, tools appear on the pegboard, a plant turns up, then string lights, a cat, and finally the trophy.

## Controls

- One finger on a phone, mouse on a desktop. No buttons to learn.
- Drag to scrub, rub in circles to polish, turn screws in circles, trace a wire to solder it, drag parts into place.
- Sound can be muted with the speaker icon. Progress is saved in the browser.

## Technical notes

- Plain HTML5 canvas and JavaScript. No frameworks, no build step, no external assets.
- All art is drawn procedurally and all sound is synthesised with WebAudio at runtime.
- Works portrait and landscape, touch and mouse, and stays well under 1 MB.
- `localStorage` keeps which objects you have repaired.

## Files

```
index.html        entry point
css/style.css     page shell
js/util.js        maths, colour, shapes, particles
js/audio.js       synthesised sound engine
js/art.js         damage, tools, workshop scene
js/objects.js     the fifteen objects and their repairs
js/play.js        gesture mechanics
js/game.js        layout, loop, HUD, progression
```

MIT licensed. Made by Akash Vishwakarma.
