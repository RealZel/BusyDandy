import { SCENES } from "./scenes.js";
import { clamp, wrap } from "./pixels.js";

const REEL_PAUSE_MS = 650;

export function newPlayback() {
  return { index: 0, startedAt: null, reel: false };
}

export function selectScene(playback, delta) {
  return { ...newPlayback(), index: wrap(playback.index + delta, SCENES.length) };
}

export function playScene(playback, now) {
  return { ...playback, startedAt: now };
}

export function toggleReel(playback, now) {
  return { index: playback.index, startedAt: playback.reel ? null : now, reel: !playback.reel };
}

export function advancePlayback(playback, now) {
  const scene = SCENES[playback.index];
  if (playback.reel && now - playback.startedAt >= scene.duration + REEL_PAUSE_MS) {
    return { index: wrap(playback.index + 1, SCENES.length), startedAt: now, reel: true };
  }
  return playback;
}

export function playbackFrame(playback, now) {
  const scene = SCENES[playback.index];
  const started = playback.startedAt !== null;
  const elapsed = started ? clamp(now - playback.startedAt, 0, scene.duration) : scene.poster * 1000;
  const playing = started && elapsed < scene.duration;
  return {
    scene,
    elapsed,
    progress: started ? Math.floor(12 * elapsed / scene.duration) : 0,
    mode: playback.reel ? "REEL" : playing ? "PLAYING" : started ? "COMPLETE" : "READY",
    description: started && !playing ? scene.action : scene.style,
    animate: playback.reel || playing,
  };
}
