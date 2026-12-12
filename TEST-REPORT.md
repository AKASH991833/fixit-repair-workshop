# FIX IT - playthrough test report

Everything below was run against the real build in headless Chrome, driven by real mouse input
(Chrome DevTools Protocol `Input.dispatchMouseEvent`), not by calling game functions.

## 1. Full playthrough, desktop viewport 1280x720

A scripted player started the game and played all fifteen objects to the end: scrubbing,
polishing, turning screws, tracing solder and glue, dragging parts into place. It finished with
the game in its completion state, all 15 objects repaired.

```
FINAL {"mode":"finished","done":15}   STUCK []
```

No stage had to be forced or skipped. Stages that were checked include every mechanic the game
uses: scrub (wrench), trace + hold (mug, clock, chair, frame), rotate (flashlight cap, radio
screws, kettle bolts, clock crown), polish (phone, bell, frame), drag (battery, fuse, antenna,
robot gear and plug), rotate-to-align (music box gears).

## 2. Phone-sized viewport 390x844 (touch emulation on)

- Layout switches to the portrait composition: HUD pips on top, customer card top-left, the
  object centred on the bench, tool chip at the bottom.
- Object art stays inside the viewport with no clipping, and the speech bubble clears the object.
- Same build, same code path: the game listens to pointer events, so touch and mouse are the
  same input.

Screenshots: `screenshots/phone-01-wrench.png`, `screenshots/phone-02-robot.png`.

## 3. Desktop screenshots

- `screenshots/title.png` - title screen
- `screenshots/desktop-01-wrench.png` - rust scrub, job 1
- `screenshots/desktop-02-headphones.png` - solder trace, job 6
- `screenshots/desktop-03-musicbox.png` - gear alignment, job 13
- `screenshots/all-fifteen-objects.png` - all fifteen objects as they arrive, for art review

## 4. What was not tested

- Real iOS and Android hardware (tested in emulated viewports only).
- Safari and Firefox (Chrome and Edge are the browsers the portal requires).
- Audio output could not be heard in a headless run; the sound engine is synthesised WebAudio
  and was exercised without errors, but the mix has only been checked by code review.
- Long sessions past the fifteen objects.
