#!/usr/bin/env bash
# Regenerate the narration (audio/vo.mp3) and its word timings (audio/words.json)
# with ElevenLabs text-to-speech (voice "Brian", eleven_multilingual_v2).
# Needs ELEVENLABS_API_KEY in the environment. Note: a new take will have slightly
# different timings, and the on-screen cues in composition/film.html are tuned to
# the committed take, so only regenerate if you also retime the visuals.
set -euo pipefail
cd "$(dirname "$0")/../audio"
: "${ELEVENLABS_API_KEY:?set ELEVENLABS_API_KEY}"
tmp=$(mktemp)
curl -sf -X POST "https://api.elevenlabs.io/v1/text-to-speech/nPczCjzI2devNBz1zQrb/with-timestamps" \
  -H "xi-api-key: ${ELEVENLABS_API_KEY}" -H "Content-Type: application/json" \
  -d @voiceover_request.json -o "$tmp"
python3 - "$tmp" <<'PY'
import json, base64, sys
d = json.load(open(sys.argv[1]))
open("vo.mp3", "wb").write(base64.b64decode(d["audio_base64"]))
a = d["alignment"]; words = []; cur = ""; s = e = None
for c, t0, t1 in zip(a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]):
    if c == " ":
        if cur: words.append((cur, s, e)); cur = ""
        continue
    if not cur: s = t0
    cur += c; e = t1
if cur: words.append((cur, s, e))
json.dump(words, open("words.json", "w"))
print(f"{len(words)} words, ends at {words[-1][2]:.2f}s")
PY
rm -f "$tmp"
