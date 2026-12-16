# RumenMic: virtual bench for the explorer

Runs the unchanged `lab.js` in Node with a stand-in page: the elements it looks up, a canvas that
keeps the pixels it draws, and an audio decoder for 16-bit WAV. Then it checks what an observer
would see on the spectrogram.

    node --test sim/explorer.test.cjs    # a few seconds
    node sim/explorer_check.cjs          # writes results/explorer_check.json

## What it found (2026-12-08)

1. **The demo works as the README says.** At the first pulse, channel 1 is brightest at about
   600 Hz and channel 2 at about 1,000 Hz, so the two channels can be told apart.
2. **Short sounds disappeared from long clips (fixed).** The spectrogram has 840 columns across
   the whole clip, and each column was drawn from just 512 samples (11 ms at 48 kHz) at its start.
   Everything between two columns was not drawn. Twenty 50 ms clicks (the length of a chew or the
   start of a cough) were placed at random in quiet 48 kHz clips:

   | Clip length | Gap between columns | Clicks visible before | Clicks visible now |
   | --- | --- | --- | --- |
   | 5 s | 6 ms | 100% | 100% |
   | 10 s | 12 ms | 100% | 100% |
   | 30 s | 36 ms | 100% | 100% |
   | 60 s | 72 ms | 40% | 100% |
   | 3 min | 215 ms | 15% | 100% |

   **Fixed:** each column now covers its own stretch of the clip and is drawn from the 512 samples
   around the loudest moment in it, so a short sound always reaches the picture. In a long clip a
   column still shows one moment, so two different sounds in the same column (215 ms at 3 min)
   show as one; keep excerpts short when you compare sounds that close together.

## Assumptions

| Item | Value |
| --- | --- |
| Recording | mono 48 kHz, quiet background (noise about −50 dBFS) |
| Short sound | 50 ms broadband burst, peak 0.3, dying away with a 15 ms time constant |
| Visible | the 1–3 kHz rows of a column touching the click are clearly brighter than a quiet column |
