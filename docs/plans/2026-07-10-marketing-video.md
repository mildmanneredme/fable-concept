# Patientside — launch film ("The Ledger") — 72s, 1920×1080@30

*Remotion composition spec. Assets per the asset plan; VO in Rob's voice (ELEVENLABS
ROB_VOICE_ID, eleven_multilingual_v2). Every visual carries the brand system — the film must
look like the website in motion.*

## Voiceover script (7 segments, ~140 words ≈ 60s spoken + breathing room)

1. "This is a dental quote… for forty-two thousand dollars."
2. "For millions of people, a number like this is where the journey begins."
3. "Every year, three million patients fly to Thailand — for world-class care at a fifth of the price."
4. "But here's what nobody tells you. Almost every advisor you'll meet is paid by the clinics they recommend. Commissions of up to thirty percent. Their advice… is inventory."
5. "Patientside is different by design. We read the quotes you already have. We find what they don't say — the missing brands, the absent warranties, the costs that appear after you've flown home. And we show you the true cost. In seconds."
6. "We take no commissions. No kickbacks. No exceptions. We are paid by you — never by clinics."
7. "Patientside. The only advisor on your side of the table."

Generate each segment as its own mp3 (`assets/audio/vo-{1..7}.mp3`) + one full read
(`vo-full.mp3`). Measure real durations with ffprobe and drive scene timing from a manifest
(`video/src/vo-manifest.json`) — do not hardcode assumed durations.

## Scene structure

| Scene | Visual | Audio | Notes |
|---|---|---|---|
| 1. Cold open (≈6s) | Paper ground, ledger rows typeset in one by one (Plex Mono), then the Fraunces number **$42,000** settles heavy | VO 1 | silence before first VO beat; number lands ON "forty-two" |
| 2. The kitchen (≈6s) | F1 clip letterboxed 2.35:1, copy-free | VO 2 | slow 2% push-in via Remotion scale |
| 3. Bangkok (≈8s) | F3 clip; stat overlays set in type: "3,000,000 patients/yr" · "⅕ the price" | VO 3 | stats animate as ledger stamps, not infographics |
| 4. The conflict (≈12s) | F5 clip 4s → cut to Remotion-native commission-web diagram: ink-navy field, nodes (HOSPITAL → ADVISOR → "ADVICE"), terracotta commission arrows thickening, "7.5–30%" stamped | VO 4 | the diagram is the film's centerpiece graphic; strictly brand tokens |
| 5. The product (≈18s) | Remotion-native ledger UI demo: quote document slides in → rows extract → jade check-rings draw → three terracotta NOT SPECIFIED stamps land (percussive) → true-cost delta counts up (Fraunces 96px) → brief 3-quote comparison grid with red cells | VO 5 | rebuild simplified ledger components inside video/ using the same tokens; crisp vector motion, no screen recording |
| 6. The pledge (≈12s) | F7 clip (patient-side desk loop) dimming to a paper card: the signed-statement text sets in Fraunces italic, a hand-drawn jade SVG underline draws beneath "you" in sync with VO | VO 6 | "Paid by you. Never by clinics." — the underline is Remotion-native (the brand's marginalia system), NOT generated footage. (A pen macro clip was shot twice and cut: seedance can't draw a clean line at macro scale. Files remain at assets/raw/film/clip-f6.mp4 — do not use.) |
| 7. End card (≈10s) | F8 clip 5s (the laugh) → ivory card: PATIENTSIDE wordmark, tagline, "patientside.co — built as a concept" | VO 7 | 2s of held silence after VO before fade — confidence |

Transitions: 12-frame cross-dissolves between filmed scenes; hard cuts into native-graphic
scenes (5 and the diagram) for percussive contrast. All type: Fraunces / Public Sans /
IBM Plex Mono per brand tokens (copy font files into video/ or import from a shared dir).

## Audio bed

No licensed music available. Attempt a minimal ambient bed: warm low drone + soft room tone
synthesized via ffmpeg (layered detuned sines ~55/110Hz through lowpass + very sparse soft
pulse), mixed at ≤ −24dB under VO, with a gentle swell into scene 6 and silence at the end
card. **Taste gate**: render a 10s preview and judge honestly — if it reads as cheesy or
distracting, ship VO-only with clean room tone. VO-only done confidently is better than bad
music. Duck any bed −6dB under active VO.

## Render targets

- `assets/videos/patientside-launch-film.mp4` — H.264 1080p30, crf 18, faststart, AAC 192k.
- A 3–4s hero-loop cut (scene 5's delta moment) exported separately for potential site use.
- QC: watch the full render start-to-finish (or filmstrip every 30 frames + audio waveform
  check); VO must never clip or overlap scene boundaries mid-word; text safe margins 5%.
