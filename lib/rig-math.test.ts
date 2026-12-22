import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FILL_CONFIG,
  SECTIONS,
  TOUR_DURATION,
  getSectionForTime,
  getTourPhase,
  hud,
  sampleTour,
} from './rig-math';

test('scrubbing forward and backward reproduces identical poses and HUD values', () => {
  const testTimes = [0, 1.5, 3.0, 4.0, 6.5, 9.0, 14.0, 19.0, 24.0, 27.8, 29.5, 30.0];
  const forwardPoses = testTimes.map((t) => sampleTour(t));
  const forwardHuds = testTimes.map((t) => hud(t));

  const reversedTimes = [...testTimes].reverse();
  const backwardPoses = reversedTimes.map((t) => sampleTour(t)).reverse();
  const backwardHuds = reversedTimes.map((t) => hud(t)).reverse();

  assert.deepEqual(forwardPoses, backwardPoses);
  assert.deepEqual(forwardHuds, backwardHuds);
});

test('tour phases and sections map accurately to keyframe timestamps', () => {
  assert.equal(getTourPhase(0), 'HERO');
  assert.equal(getTourPhase(3.0), 'HERO HOLD');
  assert.equal(getTourPhase(4.0), 'ABOUT');
  assert.equal(getTourPhase(9.0), 'EXPERIENCE');
  assert.equal(getTourPhase(14.0), 'PROJECTS');
  assert.equal(getTourPhase(19.0), 'SKILLS');
  assert.equal(getTourPhase(24.0), 'CONTACT');
  assert.equal(getTourPhase(27.5), 'TEARDOWN');
  assert.equal(getTourPhase(29.2), 'REASSEMBLY');

  assert.equal(getSectionForTime(3.0), 'HERO');
  assert.equal(getSectionForTime(4.0), 'ABOUT');
  assert.equal(getSectionForTime(9.0), 'EXPERIENCE');
  assert.equal(getSectionForTime(14.0), 'PROJECTS');
  assert.equal(getSectionForTime(19.0), 'SKILLS');
  assert.equal(getSectionForTime(24.0), 'CONTACT');
});

test('TEARDOWN sets every checklist item to DISASSEMBLED and REASSEMBLY sets all to PASS with 100% pass-rate', () => {
  const teardownHud = hud(27.8);
  assert.equal(teardownHud.phase, 'TEARDOWN');
  for (const item of teardownHud.checklist) {
    assert.equal(item.status, 'DISASSEMBLED');
  }

  const reassemblyHud = hud(29.5);
  assert.equal(reassemblyHud.phase, 'REASSEMBLY');
  assert.equal(reassemblyHud.passRate, 100);
  for (const item of reassemblyHud.checklist) {
    assert.equal(item.status, 'PASS');
  }
});

test('pass-rate is monotonic across tour from 0s to 29.5s', () => {
  let prev = hud(0).passRate;
  for (let t = 0.5; t <= TOUR_DURATION; t += 0.5) {
    const curr = hud(t).passRate;
    assert.ok(curr >= prev, `Expected passRate at t=${t} (${curr}) >= ${prev}`);
    prev = curr;
  }
  assert.equal(hud(29.5).passRate, 100);
});

test('FILL_CONFIG placeholders are preserved and About panel has HUD VALUES ARE SIMULATED note', () => {
  assert.equal(FILL_CONFIG.EMAIL, '[FILL: email]');
  assert.equal(FILL_CONFIG.GITHUB_URL, '[FILL: GitHub URL]');
  assert.equal(FILL_CONFIG.LINKEDIN_URL, '[FILL: LinkedIn URL]');
  assert.equal(FILL_CONFIG.RESUME_PDF_URL, '[FILL: resume PDF URL]');
  assert.equal(FILL_CONFIG.AVAILABILITY, '[FILL]');
  assert.equal(SECTIONS.ABOUT.footerNote, 'HUD VALUES ARE SIMULATED');
});
