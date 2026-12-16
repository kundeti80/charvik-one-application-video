# charvik-one-application-video

A 44-second cinematic showcase of **Charvik One**, presented by Kishore, in the
[charvik.ai](https://charvik.ai) brand style (navy, signature orange `#ff6700`,
the Charvik brain-and-hand symbol, "Intelligent IT. Human at Heart.").

It covers the Aria AI Intelligence Engine (Analyze · Recommend · Automate ·
Orchestrate), a walkthrough of the eight resilience modules in a Resilience
Command Center dashboard, the unified database / API / workflow engine / audit
logs, and a "Book your live demo · charvik.ai" call to action.

## Videos

| File | Format | Use it for |
|---|---|---|
| `videos/Charvik_One_LinkedIn_Facebook_16x9.mp4` | 1920×1080, 16:9 | LinkedIn and Facebook feed posts |
| `videos/Charvik_One_Reels_Stories_9x16.mp4` | 1080×1920, 9:16 | Facebook Reels/Stories, Instagram, LinkedIn mobile |
| `videos/Charvik_One_WhatsApp_9x16.mp4` | 720×1280, 9:16, ~12 MB | WhatsApp Status and chats (under the 16 MB limit) |
| `videos/archive/Charvik_One_Kishore_Showcase_v1_blue.mp4` | 1920×1080 | First cut, before the charvik.ai rebrand |

All are H.264 + AAC, 30 fps, mastered to about −14 LUFS.

> **Before publishing:** the dashboard figures (RPO/RTO, "$2.4M / hr",
> "0 transactions", region latencies and similar) are illustrative sample
> values, not real product metrics. The "Charvik One" wordmark styling is a
> composition of the Charvik symbol with "Charvik" in white and "One" in orange.

## Presentation

`presentation/Charvik_One_Showcase.pptx` is a 14-slide sales deck in the same
brand, with speaker notes on every slide. It runs: title, the challenge, meet
Charvik One, Aria, the eight capabilities, the resilience lifecycle, one slide
per stage (Prepare, Protect, Respond, Recover), the shared foundation, before
and after, next steps, and a closing slide.

The product screenshots in the deck are captured from the video's dashboard
composition, so they carry the same illustrative sample data. Each one is
captioned "Illustrative product view · sample data".

To rebuild it (needs the PowerPoint skill's `apply_theme.js`, found through
`PPTX_SKILL_DIR`):

```bash
cd composition && python3 theme.py && cd ../presentation
npm install
node make_assets.js        # backgrounds + screenshots into presentation/assets
PPTX_SKILL_DIR=/path/to/pptx-skill NODE_PATH=$PWD/node_modules node build_deck.js
```

## How it is made

Everything is generated from code, with no video editor:

- `composition/film.html` is the 16:9 motion-graphics page. Every scene is
  drawn from one deterministic `window.render(t)` function, with cues timed to
  the narration's word timings.
- `composition/theme.py` applies the charvik.ai colours and logo, producing
  `film_b.html`.
- `composition/mkv.py` re-lays every scene out for 9:16, producing `film_bv.html`.
- `audio/vo.mp3` is the narration (ElevenLabs, voice "Brian"). Its script is in
  `audio/voiceover_request.json` and its word timings are in `audio/words.json`.
  The narrator speaks *about* Kishore; it is not his voice.
- `audio/music.py` synthesises the original score (pulses, arpeggios, drums,
  risers and trailer hits on the logo reveals) to `audio/music.wav`.
- `scripts/render.js` renders a page to frames with Playwright/Chromium.
- `scripts/encode.sh` side-chain ducks the music under the voice, masters the
  mix, and encodes the three platform files.

## Rebuild

Requirements: Python 3 with `numpy`, `scipy` and `Pillow`; Node with
`playwright` (Chromium); `ffmpeg`; and the Inter / Inter Display fonts installed.

```bash
scripts/build.sh
```

This takes about 5 minutes: the two layouts render in parallel, 1320 frames
each, into `build/` (git-ignored), then the encode writes to `videos/`.

To regenerate the narration you need an ElevenLabs key
(`ELEVENLABS_API_KEY=... scripts/voiceover.sh`). A new take will have slightly
different timings, so the cues in `film.html` would need retiming.
