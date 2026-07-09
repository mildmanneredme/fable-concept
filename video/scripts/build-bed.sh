#!/usr/bin/env bash
# Synthesize the ambient bed per spec: warm detuned low drone (55/110/82Hz through
# lowpass + gentle tremolo + soft space), pre-ducked -6dB under the REAL VO timeline
# (sidechaincompress keyed on a reconstructed VO track), swelling into scene 6, silent
# at the end card. Output: video/public/audio/bed.mp3  (+ a VO-timeline reference wav).
set -euo pipefail
cd "$(dirname "$0")/../.."

AUD=assets/audio
OUT=video/public/audio
SCRATCH=/private/tmp/claude-501/-Users-robxie-Desktop-Applications-fable-concept/61bda139-cffe-48f5-94b4-457aa3b88c02/scratchpad
TOTAL=71.167

# ---- 1. Reconstruct the VO timeline (matches vo-manifest startFrames) ----
ffmpeg -y -hide_banner -loglevel error \
  -i $AUD/vo-1.mp3 -i $AUD/vo-2.mp3 -i $AUD/vo-3.mp3 -i $AUD/vo-4.mp3 \
  -i $AUD/vo-5.mp3 -i $AUD/vo-6.mp3 -i $AUD/vo-7.mp3 \
  -filter_complex "\
   [0]adelay=1200|1200[a0];\
   [1]adelay=6800|6800[a1];\
   [2]adelay=12700|12700[a2];\
   [3]adelay=20433|20433[a3];\
   [4]adelay=34700|34700[a4];\
   [5]adelay=55633|55633[a5];\
   [6]adelay=65300|65300[a6];\
   [a0][a1][a2][a3][a4][a5][a6]amix=inputs=7:normalize=0,\
   aresample=48000,apad,atrim=0:${TOTAL}[vo]" \
  -map "[vo]" -ac 1 -ar 48000 "$SCRATCH/voref.wav"

# ---- 2. Warm detuned drone ----
ffmpeg -y -hide_banner -loglevel error \
  -f lavfi -i "sine=frequency=55:sample_rate=48000:duration=${TOTAL}" \
  -f lavfi -i "sine=frequency=55.4:sample_rate=48000:duration=${TOTAL}" \
  -f lavfi -i "sine=frequency=110:sample_rate=48000:duration=${TOTAL}" \
  -f lavfi -i "sine=frequency=82.4:sample_rate=48000:duration=${TOTAL}" \
  -filter_complex "\
   [0]volume=0.50[s0];\
   [1]volume=0.42[s1];\
   [2]volume=0.20[s2];\
   [3]volume=0.14[s3];\
   [s0][s1][s2][s3]amix=inputs=4:normalize=0[m];\
   [m]lowpass=f=165,tremolo=f=0.10:d=0.45,aecho=0.8:0.7:150:0.22[drone]" \
  -map "[drone]" -ac 1 -ar 48000 "$SCRATCH/drone.wav"

# ---- 3. Duck drone under VO (-6dB), 4. envelope (swell into S6, silent at end card),
#         5. overall level (bed sits well under VO) ----
ffmpeg -y -hide_banner -loglevel error \
  -i "$SCRATCH/drone.wav" -i "$SCRATCH/voref.wav" \
  -filter_complex "\
   [0][1]sidechaincompress=threshold=0.02:ratio=6:attack=80:release=600:makeup=1[ducked];\
   [ducked]volume='if(lt(t,52),1, if(lt(t,60),1+0.45*(t-52)/8, if(lt(t,62.5),1.45, if(lt(t,63.8),1.45*(1-(t-62.5)/1.3),0))))':eval=frame[env];\
   [env]volume=0.40,afade=t=in:st=0:d=2.5[bed]" \
  -map "[bed]" -ac 1 -ar 48000 "$SCRATCH/bed.wav"

# ---- export mp3 for Remotion ----
ffmpeg -y -hide_banner -loglevel error -i "$SCRATCH/bed.wav" -codec:a libmp3lame -q:a 4 "$OUT/bed.mp3"
echo "bed.mp3 written:"
ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$OUT/bed.mp3"
echo "--- bed loudness ---"
ffmpeg -hide_banner -nostats -i "$OUT/bed.mp3" -af ebur128=framelog=quiet -f null - 2>&1 | grep -A4 "Integrated" | head -6 || true
