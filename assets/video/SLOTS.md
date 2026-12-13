# Groundwork MP4 slots (layout baseline)

Single source of truth for the find-and-replace films on the page after the access code.
Status: layout baseline. Paul approves all films, copy and layout.

## How to drop in a film

1. Encode the new film as H.264 video, AAC audio or no audio, faststart, 1080p or less, under 25 MiB.
2. Save it in this folder under the exact video file name in the table below.
3. In index.html, find the slot wrapper for that film and add data-slot-ready="true" to it, next to its data-slot-src. Example: <div class="hero__media" data-slot="slot-01-hero" data-slot-src="assets/video/slot-01-hero.mp4" data-slot-ready="true">
4. Optional: save a new poster over the poster file name (SVG, or a JPEG or PNG with the poster attribute in index.html pointed at it, 16:9).
5. While a slot has no data-slot-ready="true", the page never requests its MP4, so an empty slot causes no 404. The SVG poster stays, the hero pause button stays hidden, and the slot-02 play button stays hidden.

## Slot map (two hero films for now)

| Slot | Role | Video file | Poster file | Aspect | Playback | File now |
|---|---|---|---|---|---|---|
| slot-01-hero | Hero background reel, full width behind the headline | assets/video/slot-01-hero.mp4 | assets/video/slot-01-hero-poster.svg | 16:9, 1920 x 1080 | muted, loop, playsinline, no controls, dark overlay. Starts after the code is accepted. Poster only under reduced motion or data saver. Pause and play button bottom left once the film is attached. | SVG placeholder poster, MP4 not added yet |
| slot-02-hero | Hero featured film, framed card beside the headline | assets/video/slot-02-hero.mp4 | assets/video/slot-02-hero-poster.svg | 16:9, 1920 x 1080 | poster first, plays on click with native controls and sound, playsinline | SVG placeholder poster, MP4 not added yet |

The SVG placeholder posters are dark executive frames drawn locally with the slot name in small text. They hold no stock, client or private footage.

## Behavior notes

- Films load only after the access code is accepted (preload none before that).
- The slot-01 poster path also appears once in showcase.css as the hero background fallback.
- If an attached slot file fails to load, the poster stays and the play control hides, so the slot never looks broken.
- Any file in this folder is public on GitHub Pages by direct URL. Put no private or client footage here without Paul's decision.
- assets/logo.mp4 and assets/main.mp4 are not slots. They stay as they are. The DreamHome film (assets/main.mp4) opens from the DreamHome presentation button.

## Room for later

More slots follow the same pattern: slot-03.mp4 with slot-03-poster.svg, each in a data-slot wrapper with data-slot-src. Add a row here when one is added.

## Log

| Date | Slot | Change |
|---|---|---|
| 2026-12-12 | slot-01-hero, slot-02-hero | Placeholder clips and JPEG posters for the layout draft |
| 2026-12-13 | slot-01-hero, slot-02-hero | SVG placeholder posters replace the JPEG posters. Placeholder clips removed. Films attach only with data-slot-ready="true". |
