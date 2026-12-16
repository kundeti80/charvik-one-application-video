#!/usr/bin/env bash
# Mix narration + score and encode the three platform deliverables into videos/.
# Expects frames in build/fr_h (1920x1080) and build/fr_v (1080x1920) and audio/music.wav.
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=videos
AF="[1:a]adelay=1000|1000,aresample=48000,highpass=f=70,equalizer=f=3500:t=q:w=1:g=2,acompressor=threshold=-22dB:ratio=3:attack=5:release=80,volume=3.0,apad=whole_dur=44,asplit=2[vo][sc];[2:a]aresample=48000,volume=0.26[m];[m][sc]sidechaincompress=threshold=0.02:ratio=6:attack=15:release=400[md];[md][vo]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11[a]"
IN_A="-i audio/vo.mp3 -i audio/music.wav"
# LinkedIn + Facebook feed: 16:9 1080p
ffmpeg -y -v error -framerate 30 -i build/fr_h/f%05d.jpg $IN_A -filter_complex "$AF" -map 0:v -map "[a]" \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -profile:v high -movflags +faststart \
  -c:a aac -b:a 256k -ar 48000 -t 44 $OUT/Charvik_One_LinkedIn_Facebook_16x9.mp4
# Facebook Reels/Stories, Instagram, LinkedIn mobile: 9:16 1080x1920
ffmpeg -y -v error -framerate 30 -i build/fr_v/f%05d.jpg $IN_A -filter_complex "$AF" -map 0:v -map "[a]" \
  -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -profile:v high -movflags +faststart \
  -c:a aac -b:a 256k -ar 48000 -t 44 $OUT/Charvik_One_Reels_Stories_9x16.mp4
# WhatsApp: 9:16 720x1280, two-pass to ~12 MB (under the 16 MB media limit)
ffmpeg -y -v error -framerate 30 -i build/fr_v/f%05d.jpg -vf "scale=720:1280:flags=lanczos" -c:v libx264 -preset slow \
  -b:v 2000k -pass 1 -passlogfile build/wa -an -f mp4 -t 44 /dev/null
ffmpeg -y -v error -framerate 30 -i build/fr_v/f%05d.jpg $IN_A -filter_complex "[0:v]scale=720:1280:flags=lanczos[v];$AF" \
  -map "[v]" -map "[a]" -c:v libx264 -preset slow -b:v 2000k -maxrate 3000k -bufsize 4000k -pass 2 -passlogfile build/wa \
  -pix_fmt yuv420p -profile:v main -level 3.1 -movflags +faststart -c:a aac -b:a 128k -ar 44100 -t 44 \
  $OUT/Charvik_One_WhatsApp_9x16.mp4
ls -la $OUT
