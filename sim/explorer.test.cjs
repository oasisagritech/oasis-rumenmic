'use strict';
// Checks on the virtual bench for the explorer (sim/explorer_check.cjs): unchanged lab.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const sim = require('./explorer_check.cjs');

test('the demo shows 600 Hz pulses on channel 1 and 1000 Hz pulses on channel 2', async () => {
  const lab = await sim.openLab();
  lab.els.channel.selectedIndex = 0; lab.page.draw();
  assert.ok(Math.abs(sim.peakRowHz(lab.els.plot.image, 6000, 3) - 600) < 60);
  lab.els.channel.selectedIndex = 1; lab.page.draw();
  assert.ok(Math.abs(sim.peakRowHz(lab.els.plot.image, 6000, 3) - 1000) < 60);
});

test('every short click shows in a 10 s excerpt', async () => {
  const lab = await sim.openLab();
  assert.equal((await sim.shortSoundsVisible(lab, 10)).visiblePct, 100);
});

test('every short click shows in a 3 minute clip too (each column drawn from its loudest moment)', async () => {
  const lab = await sim.openLab();
  assert.equal((await sim.shortSoundsVisible(lab, 180)).visiblePct, 100);
});
