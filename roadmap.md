# Swasthya Voice Saathi – Complete Upgrade

- [x] Update languages, exact spoken prompts, voice number/name/color commands, and short-answer recording rules for Telugu, English, and Tamil.
- [x] Implement multi-turn adaptive symptom intake, symptom summary confirmation, strict medicine safety, medical honesty, and immediate emergency detection.
- [x] Build the updated mobile-friendly voice UI: automatic welcome tour with red Option 1/2/3 highlights, Green YES / Red NO confirmation buttons revealed after explanation, one-at-a-time question screen, Repeat option, and emergency 112/108 banner.
- [x] Prevent overlapping audio/mic sessions, auto-stop recording cleanly without a manual stop button, and handle mic/network/unclear errors politely.
- [ ] Pre-record all updated spoken prompt MP3s for Telugu, English, and Tamil (`bun run scripts/generate-prompts.ts --force` blocked by AI Gateway 402 payment_required until workspace credits are topped up).
- [ ] Verify live AI voice-to-guidance end-to-end consultation in Telugu, English, and Tamil (unit tests and browser UI flow verified; live STT/LLM/TTS responses blocked by AI Gateway 402 payment_required until credits are topped up).
