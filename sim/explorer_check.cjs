'use strict';
/* Virtual bench for the RumenMic explorer: runs the unchanged lab.js in Node with a stand-in page
   (the elements it looks up, a canvas that keeps the pixels it is given, and an AudioContext that
   decodes 16-bit WAV), then asks what an observer would see on its spectrogram.

   1. The built-in demo: does each channel show its own pulse frequency (600 and 1000 Hz)?
   2. Short sounds in long clips: the spectrogram draws 840 columns across the whole clip, each from
      512 samples around the loudest moment in that column's stretch of the clip. Clicks of 50 ms (a chew, a cough onset) are placed at random in clips of
      different lengths, at the 48 kHz the I2S microphones record. How many show up?

     node sim/explorer_check.cjs        # a few seconds; writes sim/results/explorer_check.json
*/
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const LAB = fs.readFileSync(path.join(__dirname, '..', 'lab.js'), 'utf8');

function element(id) {
  const el = {
    id, value: '', textContent: '', disabled: false, hidden: false, style: {}, files: [], selectedIndex: 0,
    // a <select> refilled with new options goes back to its first option
    children: [], replaceChildren(...kids) { this.children = kids; this.value = kids[0]?.value ?? ''; this.selectedIndex = 0; },
    addEventListener() {}, pause() {}, load() {}, removeAttribute() {}, reportValidity: () => true, prepend() {},
    currentTime: 0, paused: true, readyState: 0,
  };
  if (id === 'plot') {
    el.width = 840; el.height = 160;
    el.getContext = () => ({
      createImageData: (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(4 * w * h) }),
      putImageData(img) { el.image = img; },
    });
  }
  return el;
}

function decodeWav(arrayBuffer) {
  const v = new DataView(arrayBuffer);
  const channels = v.getUint16(22, true), rate = v.getUint32(24, true), bytes = v.getUint32(40, true);
  const frames = bytes / (2 * channels);
  const data = Array.from({ length: channels }, () => new Float32Array(frames));
  for (let i = 0; i < frames; i++)
    for (let c = 0; c < channels; c++) data[c][i] = v.getInt16(44 + 2 * (i * channels + c), true) / 32768;
  return { sampleRate: rate, numberOfChannels: channels, duration: frames / rate, getChannelData: (c) => data[c] };
}

function wav(channelsData, rate) {
  const channels = channelsData.length, frames = channelsData[0].length;
  const buf = new ArrayBuffer(44 + frames * channels * 2), v = new DataView(buf);
  const tag = (i, s) => [...s].forEach((ch, j) => v.setUint8(i + j, ch.charCodeAt(0)));
  tag(0, 'RIFF'); v.setUint32(4, buf.byteLength - 8, true); tag(8, 'WAVE'); tag(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, channels, true); v.setUint32(24, rate, true);
  v.setUint32(28, rate * channels * 2, true); v.setUint16(32, channels * 2, true); v.setUint16(34, 16, true);
  tag(36, 'data'); v.setUint32(40, frames * channels * 2, true);
  for (let i = 0; i < frames; i++)
    for (let c = 0; c < channels; c++)
      v.setInt16(44 + 2 * (i * channels + c), Math.max(-32768, Math.min(32767, Math.round(channelsData[c][i] * 32767))), true);
  return new Blob([buf], { type: 'audio/wav' });
}

/* Load the unchanged lab.js into a fresh page; returns the page's globals and its elements. */
async function openLab() {
  const els = {};
  const page = {
    document: { getElementById: (id) => (els[id] ||= element(id)), createElement: (t) => element(t) },
    Option: function Option(text, value) { this.text = text; this.value = value; },
    AudioContext: class { async decodeAudioData(b) { return decodeWav(b); } },
    Blob, URL, setTimeout, Math, Number, String, Array, Float64Array, Error, console,
  };
  vm.createContext(page);
  vm.runInContext(LAB, page);
  await new Promise((r) => setTimeout(r, 0));   // the demo clip loads on start
  await new Promise((r) => setTimeout(r, 0));
  return { page, els };
}

async function show(lab, blob, name) {
  await lab.page.loadAudio(blob, name);
  return lab.els.plot.image;
}

/* Brightness of each column of the plot, averaged over the rows for 1-3 kHz. */
function columnBrightness(image, topHz) {
  const { width, height, data } = image, out = new Float64Array(width);
  const rows = [];
  for (let y = 0; y < height; y++) { const hz = topHz * (1 - y / (height - 1)); if (hz >= 1000 && hz <= 3000) rows.push(y); }
  for (let x = 0; x < width; x++) {
    let s = 0;
    for (const y of rows) s += data[4 * (x + y * width) + 1];   // green channel rises with level
    out[x] = s / rows.length;
  }
  return out;
}

/* The demo's two channels: frequency of the brightest row in the first pulse's columns. */
function peakRowHz(image, topHz, x) {
  const { width, height, data } = image;
  let best = 0, bestY = 0;
  for (let y = 0; y < height; y++) { const g = data[4 * (x + y * width) + 1]; if (g > best) { best = g; bestY = y; } }
  return topHz * (1 - bestY / (height - 1));
}

function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => ((s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296);
}

/* A quiet barn clip with `clicks` 50 ms broadband bursts at random times; share of them that light
   up the spectrogram (1-3 kHz brighter than the quiet columns). */
async function shortSoundsVisible(lab, seconds, { rate = 48000, clicks = 20, seed = 1 } = {}) {
  const r = rng(seed), n = Math.round(seconds * rate), x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = 0.003 * (r() + r() + r() - 1.5);
  const times = Array.from({ length: clicks }, (_, k) => (k + 0.2 + 0.6 * r()) * seconds / clicks);
  for (const t of times) {
    const s = Math.round(t * rate);
    for (let i = 0; i < 0.05 * rate && s + i < n; i++) x[s + i] += 0.3 * Math.exp(-i / (0.015 * rate)) * (2 * r() - 1);
  }
  const image = await show(lab, wav([x], rate), `clicks-${seconds}s`);
  const b = columnBrightness(image, Math.min(6000, rate / 2));
  const quiet = [...b].sort((p, q) => p - q)[Math.floor(b.length / 2)];
  let seen = 0;
  for (const t of times) {
    // the columns whose stretch of the clip overlaps the click (lab.js: column x covers
    // samples x*n/width to (x+1)*n/width)
    let lit = false;
    const span = n / b.length;
    for (let col = Math.floor(t * rate / span); col <= Math.min(b.length - 1, Math.floor((t + 0.05) * rate / span)); col++)
      if (b[col] > quiet + 40) lit = true;
    if (lit) seen++;
  }
  return { seconds, clicks, seen, visiblePct: Math.round(100 * seen / clicks),
    msBetweenColumns: Math.round(1000 * seconds / (b.length - 1)), msPerColumn: Math.round(1000 * 512 / rate) };
}

async function main() {
  const lab = await openLab();
  const demo = lab.els.plot.image;
  const report = { note: 'Unchanged lab.js in a stand-in page.', demo: {}, shortSounds: [] };
  for (const ch of [0, 1]) {
    lab.els.channel.selectedIndex = ch;
    lab.page.draw();
    report.demo[`channel ${ch + 1} peak Hz at the first pulse`] = Math.round(peakRowHz(lab.els.plot.image, 6000, 3));
  }
  report.demo.drawn = Boolean(demo);
  console.log('Demo clip:', report.demo);
  for (const seconds of [5, 10, 30, 60, 180]) {
    const s = await shortSoundsVisible(lab, seconds);
    report.shortSounds.push(s);
    console.log(`  ${String(seconds).padStart(3)} s clip at 48 kHz: ${s.visiblePct}% of 50 ms clicks visible ` +
      `(a column every ${s.msBetweenColumns} ms, each from the loudest ${s.msPerColumn} ms in it)`);
  }
  const file = path.join(__dirname, 'results', 'explorer_check.json');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(report, null, 2) + '\n');
  console.log('wrote', file);
  return report;
}

module.exports = { openLab, show, shortSoundsVisible, peakRowHz, wav };
if (require.main === module) main();
