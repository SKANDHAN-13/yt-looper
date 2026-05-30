# YT Loop

A minimal YouTube extension that loops a custom start-to-end range of a video, indefinitely, until you navigate to a different video.

No iteration count, no playlist looping — just precise, frictionless A/B looping that gets out of the way.

## Why

YouTube's built-in "Loop" right-click only loops the entire video. Most "looper" extensions either do the same or come bundled with playlist features you don't need. This is the smallest possible tool that does the one thing well.

## Behavior

- Open any YouTube video.
- Click **Set Start** at the moment you want the loop to begin.
- Click **Set End** at the moment you want it to stop.
- Click **Enable Loop**. The playhead snaps back to start whenever it crosses end, forever, until you disable it or leave the page.
- Switching to a different video automatically clears the markers and disables the loop. Set them again on the new page.

The loop state lives only in the page's content script — it is intentionally not persisted across videos, sessions, or page reloads.

## Install (developer mode)

1. Clone this repo.
2. Open `chrome://extensions/` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and select the cloned directory.
4. Pin the extension and open any YouTube video.

Tested on Chromium-based browsers. Firefox support via `webextension-polyfill` is on the roadmap.

## Roadmap

- Named loop presets per video (multiple A/B ranges, switchable from the popup)
- Draggable handles on the player's progress bar
- Keyboard shortcuts (`[` set start, `]` set end, `L` toggle)
- Per-loop playback speed with pitch preservation
- Caption-aware loops (click a transcript line to loop just that line)
- Shareable deep links (`?loop=30-45&speed=0.75`)
- Firefox build

## File layout

```
manifest.json   # MV3 manifest
content.js      # runs on youtube.com; owns the video element + loop logic
popup.html      # extension popup markup
popup.js        # popup ↔ content-script messaging
popup.css       # popup styling
```

## License

MIT
