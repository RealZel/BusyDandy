import manifest from "./appmeta/manifest.json";
import { SCENES, renderScene } from "./scenes.js";
import { advancePlayback, newPlayback, playbackFrame, playScene, selectScene, toggleReel } from "./playback.js";

const FRAME_MS = 56;
const DISPLAY = "http://localhost/api/display/draw";
const INK = "#FFFFFFFF";
const GRAY = "#AAAAAAFF";
const DARK = "#242424FF";

let playback = newPlayback();
let timer = null;
let stopped = false;
let drawing = false;
let lastFront = "";
let lastRear = "";
let lastError = "";

function text(id, value, x, y, font, color = INK, align = "top_left") {
  return { id, type: "text", display: "back", x, y, align, font, color, text: value, z_index: 2 };
}

function box(id, x, y, width, height, color) {
  return { id, type: "rectangle", display: "back", align: "top_left", x, y, width, height,
    fill: "solid", fill_colors: [color], border_width: 0, z_index: 1 };
}

function dashboard(frame, index) {
  return [
    box("header", 0, 0, 148, 13, DARK),
    box("footer", 0, 63, 148, 17, DARK),
    text("app", "BUSYDANDY", 5, 3, "small"),
    text("position", (index + 1) + "/" + SCENES.length, 142, 3, "tiny", INK, "top_right"),
    text("title", frame.scene.name.toUpperCase(), 5, 17, "normal"),
    text("description", frame.description, 5, 35, "tiny", GRAY),
    text("mode", frame.mode, 142, 35, "tiny", INK, "top_right"),
    ...Array.from({ length: 12 }, (_, segment) =>
      box("progress-" + segment, 5 + segment * 11, 49, 10, 5, segment < frame.progress ? INK : "#3F3F3FFF")),
    text("controls", frame.mode === "REEL" ? "START  REPLAY   OK  STOP REEL" : "START  PLAY     OK  REEL", 5, 65, "tiny"),
    text("wheel", "WHEEL  SCENE", 5, 73, "tiny", GRAY),
  ];
}

function requestDraw(delay = 0) {
  if (stopped) return;
  if (timer !== null) {
    if (delay) return;
    clearTimeout(timer);
  }
  timer = setTimeout(draw, delay);
}

async function draw() {
  timer = null;
  if (stopped) return;
  if (drawing) {
    requestDraw(FRAME_MS);
    return;
  }

  const now = Date.now();
  playback = advancePlayback(playback, now);
  const index = playback.index;
  const frame = playbackFrame(playback, now);
  const bitmap = renderScene(frame.scene, frame.elapsed);
  const rearKey = [index, frame.mode, frame.description, frame.progress].join("/");
  const elements = [];
  if (bitmap !== lastFront) elements.push({
    id: "screen", type: "xpmbitmap", display: "front", align: "top_left", x: 0, y: 0, data: bitmap,
  });
  if (rearKey !== lastRear) elements.push(...dashboard(frame, index));

  drawing = true;
  try {
    if (elements.length) {
      const response = await fetch(DISPLAY, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ application_name: manifest.id, priority: 50, elements }),
      });
      if (!response.ok) throw new Error("Display HTTP " + response.status + " " + await response.text());
      lastFront = bitmap;
      lastRear = rearKey;
      lastError = "";
    }
  } catch (error) {
    if (lastError !== String(error)) console.error(error);
    lastError = String(error);
  } finally {
    drawing = false;
    if (lastError) requestDraw(250);
    else if (frame.animate) requestDraw(FRAME_MS);
  }
}

const unbind = listen("input", (event) => {
  if (event.key === "encoder" && event.delta) {
    playback = selectScene(playback, event.delta);
    requestDraw();
  } else if (event.key === "start" && event.action === "press") {
    playback = playScene(playback, Date.now());
    requestDraw();
  } else if (event.key === "ok" && event.action === "short") {
    playback = toggleReel(playback, Date.now());
    requestDraw();
  } else if (event.key === "back" && event.action === "short") {
    stopped = true;
    if (timer !== null) clearTimeout(timer);
    setTimeout(unbind, 0);
  }
});

requestDraw();
