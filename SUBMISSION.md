# FIX IT - submission pack

**Live build:** https://akash991833.github.io/fixit-repair-workshop/
**Source:** https://github.com/AKASH991833/fixit-repair-workshop
**Engine:** HTML5 / JavaScript canvas (basic implementation, no SDK)
**PEGI:** 12 (nothing beyond mild cartoon wear and tear; no gore, no text chat, no purchases)

## Title

FIX IT

## Short description

Scrub the rust, solder the wire, wind the clock. Fifteen broken things, fifteen small repairs that
feel good to do, in a workshop that fills up as you work.

## Long description

FIX IT is a calm repair game. A customer puts something broken on your bench, tells you one line
about it, and leaves you to it.

Each object asks for a different pair of hands. A rusted wrench needs a wire brush worked back and
forth until bare steel shows through. A cracked mug needs a bead of glue traced down the split and
held shut. A flashlight needs its tail cap turned off and a fresh battery dropped in. A scratched
phone screen comes back with circles of polish. There are fifteen in all: a brass bell, headphones
with a snapped wire, an old radio with a blown fuse, a clock with cracked glass, a bent antenna, a
stuck zip, a loose kettle handle, a tin robot missing a gear, a music box out of alignment, a
cloudy picture frame and a creaking chair.

Nothing is timed, nothing can be failed. Every repair answers with the right sound and the right
amount of weight: flakes of rust lifting off, the ratchet of a screw, the sizzle of solder, the
click of a part dropping home.

As you finish jobs the workshop grows around you. The lamp warms up, tools appear on the pegboard,
a plant turns up on the bench, then string lights, then a cat asleep by the window, and finally a
trophy. Each job takes a minute or two, and the next one is already at the door.

- 15 hand-built objects, each with its own repair interaction
- 5 repair gestures: scrub, polish, turn, trace and place
- No reading required to play, everything is shown
- Portrait and landscape, one finger on a phone, mouse on a desktop
- Progress saved in the browser
- Original art and original synthesised sound, no third-party assets

## Tags

casual, relaxing, simulation, clicker, skill, one-button, mobile, html5, repair, satisfying, workshop, puzzle

## Controls

- Mouse or one finger. Drag across the object to scrub, rub in circles to polish or turn a screw,
  follow the wire to solder or glue, drag a part from the tray into its slot.
- The tool for the current job is chosen automatically and shown at the bottom of the screen.
- The speaker icon mutes the sound. The grid icon shows everything you have repaired.

## Covers

| File | Size |
|------|------|
| `covers/cover-1920x1080.png` | 1920x1080 |
| `covers/cover-800x1200.png` | 800x1200 |
| `covers/cover-800x800.png` | 800x800 |

## Trailers

| File | Size | Length |
|------|------|--------|
| `trailers/trailer-1920x1080.mp4` | 1920x1080 | 22 s |
| `trailers/trailer-1080x1620.mp4` | 1080x1620 | 22 s |

Both were recorded from the real build, driven by real mouse input, and cut from that footage.

## Check against the CrazyGames technical requirements

Source: https://docs.crazygames.com/requirements/technical/ (read 2026-12-12)

| Requirement | Status |
|-------------|--------|
| Total file size max 250 MB | Pass - the whole game is about 0.2 MB |
| File count limit 1500 | Pass - 12 files (index.html, css, 7 js) |
| Initial download <= 50 MB, <= 20 MB for the mobile homepage | Pass - ~0.2 MB, no external assets at all |
| Reach gameplay quickly (<= 20 s for externally hosted games) | Pass - one click from the title screen, everything is already loaded |
| Relative paths only, never absolute | Pass - every `src`/`href` is relative |
| Works on Chrome and Edge | Pass - tested in Chrome; standard canvas and WebAudio only |
| Mouse, keyboard and touch if mobile is supported | Pass - mouse and touch share one pointer-event code path; no keyboard is needed |
| Landscape on desktop, portrait allowed | Pass - both orientations supported, layout reflows at any aspect |
| Runs smoothly on a 4 GB Chromebook | Pass - one 2D canvas, no physics engine, procedural art, all sound synthesised |
| `user-select: none` on the body | Pass - set in `css/style.css` |
| Audio resumed inside a user gesture (iOS) | Pass - the AudioContext is created and resumed on the first pointerdown |
| No custom fullscreen button | Pass - none |
| Readable at the portal's iframe sizes and at devicePixelRatio 1 | Pass - inspected at 1280x720, 907x510 and 390x844, captured at 800x450 and 1080x607 (see the note below) |
| No SDK integration (basic implementation) | Pass - no SDK calls, no ads, no external requests |

## Check against the CrazyGames gameplay requirements

Source: https://docs.crazygames.com/requirements/gameplay/ (read 2026-12-12)

| Requirement | Status |
|-------------|--------|
| Readable content at the listed iframe sizes | Pass - all UI text is 14 px or larger at the smallest tested size; the game itself needs no text to be played |
| Consistent physics across refresh rates | Pass - the game is delta-time driven and has no physics simulation to drift |
| English localization | Pass - English only |
| Intuitive controls on every device | Pass - a single gesture language, with a hint animation that shows the gesture whenever the player pauses |
| Loads quickly, no errors or crashes | Pass - no console errors in a full playthrough; loads from a cold start in well under a second locally |
| Originality | Pass - original art, original code, original sound; no third-party assets, not a clone of an existing title |
| Fullscreen handled by the portal | Pass - no custom fullscreen control |
| No cross-promotion, no external links, no store links | Pass - the game contains no links at all |
| PEGI 12 | Pass - household objects only, no violence, no gore, no chat, no purchases |

### Note on the small iframe sizes

The layout is recomputed from the viewport on every resize, the object is scaled from
`min(width, height)`, and the HUD is anchored to the edges. I inspected 907x510 (the smallest
desktop iframe) by eye: the speech bubble, the object, the bench and the tool chip all sit inside
the frame and the text is legible. 800x450, 1080x607, 1280x720 and 390x844 were captured as
screenshots in `screenshots/`. 1216x684, 821x462, 1366x768, 1536x864 and 1920x1080 were not
captured one by one; they sit between the sizes that were.
