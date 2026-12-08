# RumenMic: virtual bench for the explorer

Runs the unchanged `lab.js` in Node with a stand-in page: the elements it looks up, a canvas that
keeps the pixels it draws, and an audio decoder for 16-bit WAV. Then it checks what an observer
would see on the spectrogram.

    node --test sim/explorer.test.cjs    # a few seconds
    node sim/explorer_check.cjs          # writes results/explorer_check.json

## What it found (2026-12-08)

1. **The demo works as the README says.** At the first pulse, channel 1 is brightest at about
   600 Hz and channel 2 at about 1,000 Hz, so the two channels can be told apart.
2. **Short sounds disappear from long clips.** The spectrogram has 840 columns across the whole
   clip, and each column is drawn from just 512 samples (11 ms at 48 kHz). Everything between two
   columns is not drawn. Twenty 50 ms clicks (the length of a chew or the start of a cough) were
   placed at random in quiet 48 kHz clips:

   | Clip length | Clicks visible | Gap between columns |
   | --- | --- | --- |
   | 5 s | 100% | 6 ms |
   | 10 s | 100% | 12 ms |
   | 30 s | 100% | 36 ms |
   | 60 s | 40% | 72 ms |
   | 3 min | 15% | 215 ms |

   You still hear every click; it is only the picture that misses them. **Keep excerpts to 30 s
   or less** when you look for short sounds on the spectrogram. The README already asks for short
   matched excerpts; this gives the number. A code change could draw each column from the loudest
   slice in its span instead of the first; it is not made here, because the explorer is also the
   kit on the website.

## Assumptions

| Item | Value |
| --- | --- |
| Recording | mono 48 kHz, quiet background (noise about −50 dBFS) |
| Short sound | 50 ms broadband burst, peak 0.3, dying away with a 15 ms time constant |
| Visible | the 1–3 kHz rows of a column touching the click are clearly brighter than a quiet column |
