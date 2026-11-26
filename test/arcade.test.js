import assert from "node:assert/strict";
import test from "node:test";
import { SCENES, renderScene } from "../src/scenes.js";
import { advancePlayback, newPlayback, playbackFrame, playScene, selectScene, toggleReel } from "../src/playback.js";

test("all six scenes use valid 72 × 16 bitmaps throughout playback", () => {
  assert.equal(new Set(SCENES.map((scene) => scene.id)).size, 6);
  for (const scene of SCENES) {
    assert.notEqual(renderScene(scene, 0), renderScene(scene, scene.duration), scene.id);
    for (let elapsed = 0; elapsed <= scene.duration; elapsed += 53) {
      const [magic, geometry, ...lines] = renderScene(scene, elapsed).split("\n");
      const [width, height, colors] = geometry.split(" ").map(Number);
      assert.deepEqual([magic, width, height], ["! XPM2", 72, 16]);
      const palette = new Set(lines.slice(0, colors).map((line) => line[0]));
      const rows = lines.slice(colors);
      assert.equal(rows.length, height);
      for (const row of rows) {
        assert.equal(row.length, width);
        assert.ok([...row].every((color) => palette.has(color)), scene.id + " at " + elapsed);
      }
    }
  }
});

test("Start replays the current scene and a single run settles on its final frame", () => {
  const first = newPlayback();
  assert.equal(playbackFrame(first, 0).mode, "READY");
  const started = playScene(first, 100);
  assert.equal(playbackFrame(started, 101).mode, "PLAYING");
  const end = 100 + SCENES[0].duration;
  assert.equal(playbackFrame(started, end).mode, "COMPLETE");
  assert.equal(playbackFrame(started, end).progress, 12);
  assert.equal(playbackFrame(started, end).animate, false);
  assert.equal(playbackFrame(playScene(started, end + 10), end + 10).elapsed, 0);
});

test("the wheel wraps and stops active playback", () => {
  const last = selectScene(toggleReel(newPlayback(), 100), -1);
  assert.equal(last.index, SCENES.length - 1);
  assert.equal(last.reel, false);
  assert.equal(last.startedAt, null);
  assert.deepEqual(selectScene(last, 1), newPlayback());
});

test("reel displays the end frame briefly, cycles and can be stopped", () => {
  const last = selectScene(newPlayback(), -1);
  const reel = toggleReel(last, 50);
  const end = 50 + SCENES[last.index].duration;
  const held = advancePlayback(reel, end + 200);
  assert.equal(held.index, reel.index);
  assert.equal(playbackFrame(held, end + 200).progress, 12);
  const next = advancePlayback(reel, end + 651);
  assert.equal(next.index, 0);
  assert.equal(playbackFrame(next, end + 651).mode, "REEL");
  assert.deepEqual(toggleReel(next, end + 652), newPlayback());
});
