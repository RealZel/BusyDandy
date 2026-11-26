import { Pixels, WIDTH, HEIGHT, blend, clamp, palette, sparks, wrap } from "./pixels.js";

const COURIER = [
  "  ff   ",
  " fhgg  ",
  " fgggg ",
  "  ffg  ",
  " gfggx ",
  "  ggg  ",
];
const ROOFS = [[-16, 24, 13], [34, 53, 11], [61, 87, 13], [96, 128, 11], [135, 159, 13]];
const JUMPS = [[18, 38, 13, 11], [47, 64, 11, 13], [79, 101, 13, 11]];

function rooftop(screen, t) {
  const world = 8 + t * 23;
  const camera = Math.floor(Math.max(0, world - 19));
  screen.box(0, 0, WIDTH, 3, "a");
  screen.box(0, 3, WIDTH, 3, "b");
  screen.box(0, 6, WIDTH, 10, "c");
  const sun = 56 - camera * 0.09;
  screen.disc(sun, 5, 4, "j");
  screen.box(sun - 4, 6, 9, 1, "b");
  screen.box(sun - 3, 8, 7, 1, "c");
  for (let i = 0; i < 17; i++) {
    const x = i * 9 - Math.floor(camera * 0.32) - 7;
    const top = 9 + i * 5 % 4;
    screen.box(x, top, 5 + (i % 3), HEIGHT - top, "k");
    if (i % 3 === 0) screen.point(x + 2, top + 1, "b");
  }
  for (const [start, end, y] of ROOFS) {
    const x = start - camera;
    const width = end - start + 1;
    screen.box(x, y, width, HEIGHT - y, "d");
    screen.box(x, y, width, 1, "e");
    for (let column = x + 3; column < x + width - 1; column += 5) {
      screen.box(column, y + 2, 2, 1, "k");
    }
  }

  let foot = 13;
  let jumping = false;
  for (const [from, to, ground, landing] of JUMPS) {
    if (world < from) break;
    if (world < to) {
      const amount = (world - from) / (to - from);
      foot = blend(ground, landing, amount) - Math.sin(Math.PI * amount) * 4.7;
      jumping = true;
      break;
    }
    foot = landing;
  }
  const x = world - camera;
  const y = Math.max(0, Math.round(foot) - 7);
  screen.sprite(x - 4, y, COURIER);
  const stride = jumping ? 1 : Math.floor(t * 11) % 2;
  screen.box(x - 3 + stride, y + 6, 2, 1, "g");
  screen.box(x + 1 - stride, y + 6, 2, 1, "f");
  if (jumping) {
    screen.point(x - 7, y + 5, "x");
    screen.point(x - 9, y + 6, "e");
  }
  if (world < 42) {
    const tagY = 5 + Math.round(Math.sin(t * 5));
    screen.sprite(43 - camera, tagY, [" jjj ", "jjhjj", " jjj "]);
  }
  const station = 114 - camera;
  screen.box(station, 5, 9, 6, "k");
  screen.box(station + 1, 6, 7, 1, "e");
  screen.box(station + 3, 8, 3, 3, world > 110 ? "h" : "c");
  if (world > 108) {
    screen.flare(station + 4, 3, "h");
    sparks(screen, station + 4, 5, (world - 108) / 23, ["j", "h", "x"], 9);
  }
}

const SCOUT = [
  "   fgfff    ",
  "   fhhfjjj  ",
  " fffggff    ",
  "ffggggggggf ",
  "dkeekekekdk ",
  " ddddddddd  ",
];
const RIVAL = [
  "     xqq    ",
  " jjjqxxxq   ",
  "    xqqqxx  ",
  "  xqqxqqqqxx",
  "  dkkekkekdd",
  "   dddddddd ",
];

function steel(screen, t) {
  screen.box(0, 0, WIDTH, 4, "a");
  screen.box(0, 4, WIDTH, 9, "b");
  screen.disc(53, 5, 5, "j");
  screen.box(47, 6, 13, 1, "b");
  for (let x = 0; x < WIDTH; x++) {
    const dune = 10 + Math.round(1.5 * Math.sin(x * 0.15) + Math.cos(x * 0.26));
    screen.box(x, dune, 1, 14 - dune, "c");
  }
  for (const x of [4, 13, 62]) {
    screen.box(x, 6, 1, 7, "k");
    screen.box(x - 2, 7, 5, 1, "k");
    screen.point(x + 2, 6, "e");
  }
  screen.box(0, 14, WIDTH, 2, "d");
  screen.box(0, 14, WIDTH, 1, "e");
  for (let x = -Math.floor(t * 9) % 6; x < WIDTH; x += 6) screen.box(x, 15, 2, 1, "k");

  const recoil = (t >= 1.35 && t < 1.51) || (t >= 2.16 && t < 2.30) ? 2 : 0;
  const scout = blend(4, 23, t / 1.28) - recoil + blend(0, 20, (t - 3.55) / 1.5);
  const rival = blend(65, 50, t / 1.22);
  screen.sprite(scout, 8, SCOUT);
  if (t < 2.96) screen.sprite(rival, 8, RIVAL);
  if (t > 2.96) {
    screen.box(rival + 2, 12, 9, 1, "k");
    screen.box(rival + 3, 13, 7, 1, "d");
    screen.point(rival + 8, 12, "x");
  }
  for (const [from, to, start, duration] of [[34, 51, 1.36, 0.42], [52, 33, 1.77, 0.53], [34, 53, 2.18, 0.77]]) {
    const age = t - start;
    if (age < 0 || age >= duration) continue;
    const x = blend(from, to, age / duration);
    screen.box(x - 1, 9, 3, 1, "h");
    screen.point(x, 8, "j");
    if (age < 0.14) screen.flare(from, 9, "h");
  }
  const hit = t - 2.95;
  if (hit >= 0 && hit < 0.5) {
    screen.disc(rival + 5, 10, Math.max(1, 4 - Math.floor(hit * 7)), "x");
    screen.disc(rival + 4, 9, 2, "h");
  }
  sparks(screen, rival + 5, 10, hit, ["h", "x", "j"], 22, 1.08);
  for (let i = 0; i < 9; i++) {
    const age = hit - i * 0.12;
    if (age < 0 || age > 1.3) continue;
    screen.disc(rival + 5 + i + Math.round(age * 2), 10 - Math.round(age * 7), i % 3 ? 1 : 2, "c");
  }
}

const COMET_SHIP = [
  "    f      ",
  " fffggg    ",
  "ffggghhjj  ",
  " fggggggg  ",
  "  fffgg    ",
  "    f      ",
];
const STONE = [" ccc ", "ccbc ", "cbcck", " cck "];

function space(screen, t) {
  const acceleration = Math.max(0, t - 3.55);
  const moon = 65 - t * 2;
  screen.disc(moon, 11, 8, "a");
  screen.disc(moon + 2, 12, 6, "b");
  screen.box(moon - 4, 8, 9, 1, "c");
  screen.box(moon - 1, 13, 12, 1, "a");
  for (let i = 0; i < 36; i++) {
    const speed = 8 + i % 3 * 10;
    const x = wrap(i * 19 - t * speed - acceleration * 24, WIDTH);
    const y = (i * 7 + Math.floor(i / 5)) % HEIGHT;
    screen.point(x, y, i % 5 === 0 ? "j" : "k");
    if (acceleration > 0.28 && i % 4 === 0) screen.box(x, y, 4, 1, "b");
  }
  for (let i = 0; i < 6; i++) {
    const x = wrap(47 + i * 14 - t * (17 + i % 3 * 5), 91) - 5;
    const y = 1 + i * 7 % 12;
    screen.sprite(x, y, STONE);
    screen.box(x + 5, y + 1, 5 + i % 4, 1, "a");
    screen.point(x + 5, y + 1, "c");
  }
  const shipX = 14 + acceleration * 29;
  const shipY = 5 + Math.sin(t * 2.6) * 2.4;
  const thrust = 4 + Math.floor(t * 18) % 4 + Math.floor(acceleration * 8);
  screen.box(shipX - thrust, shipY + 2, thrust, 1, "x");
  screen.box(shipX - thrust * 0.55, shipY + 2, Math.ceil(thrust / 2), 1, "j");
  screen.sprite(shipX, shipY, COMET_SHIP);
  if (acceleration > 0 && acceleration < 0.43) {
    screen.flare(shipX + 8, shipY + 2, "h");
    sparks(screen, shipX + 4, shipY + 2, acceleration, ["f", "x", "h"], 18, 1.2);
  }
}

const DRIFTER = [
  "      ffffff     ",
  "   fffkkkkgfff   ",
  " ffggggggggggff  ",
  "xggggggggggggghj ",
  " kkddkkkkkddkk   ",
  "   dd     dd     ",
];

function neon(screen, t) {
  screen.box(0, 3, WIDTH, 10, "a");
  screen.box(0, 7, WIDTH, 6, "b");
  const camera = t * 17;
  for (let i = 0; i < 14; i++) {
    const x = wrap(i * 11 - camera * 0.45, 154) - 11;
    const top = 3 + i * 17 % 7;
    screen.box(x, top, 5 + i % 3, 13 - top, "c");
    screen.box(x, top, 1, 13 - top, "e");
    for (let y = top + 2; y < 12; y += 2) screen.point(x + 2 + i % 3, y, i % 2 ? "a" : "m");
  }
  screen.box(0, 12, WIDTH, 1, "m");
  screen.box(0, 13, WIDTH, 3, "d");
  for (let x = -Math.floor(camera) % 11; x < WIDTH; x += 11) screen.box(x, 14, 5, 1, "k");

  const tunnel = 73 - Math.max(0, t - 3.4) * 9;
  screen.line(tunnel - 4, 12, tunnel, 5, "x");
  screen.line(tunnel, 5, tunnel + 7, 2, "m");
  screen.line(tunnel - 2, 12, tunnel + 2, 6, "e");
  for (let i = 0; i < 5; i++) {
    const x = wrap(40 + i * 24 - camera, 120);
    const y = i % 2 ? 15 : 12;
    screen.point(x, y - 1, "x");
    screen.box(x - 1, y, 3, 1, "j");
  }
  const going = clamp((t - 2.8) / 2.3, 0, 1);
  const x = 12 + Math.sin(t * 3.2) * 4 + 45 * going * going;
  const y = 8 + Math.round(Math.sin(t * 4) * 0.8);
  for (let i = 0; i < 5; i++) {
    const depth = wrap(t * 15 + i * 4, 20);
    screen.box(x - 2 - depth, 13 + i % 2, Math.ceil(depth / 5), 1, i % 3 ? "m" : "x");
  }
  screen.sprite(x, y, DRIFTER);
  screen.box(x + 17, y + 3, 4, 1, "j");
  if (t > 2.4 && t < 3.3) {
    sparks(screen, x + 3, y + 5, t - 2.4, ["x", "m", "j"], 12, 0.65);
  }
}

const SUB = [
  "     fff      ",
  "   fggggff    ",
  " fggghhgggf   ",
  "jfgkggkggggj  ",
  "  fggggggf    ",
  "    ffff      ",
];
const JELLY = [" mmm ", "mmamm", "mamam", " m m "];
const CORAL = ["  x  ", " x x ", "x x x", " xxx ", "  x  "];

function reef(screen, t) {
  for (let y = 0; y < HEIGHT; y++) {
    screen.box(0, y, WIDTH, 1, y < 3 ? "a" : y < 8 ? "b" : "c");
  }
  for (let i = 0; i < 6; i++) {
    const x = wrap(i * 16 - t * 3, 96) - 8;
    screen.line(x, 0, x - 5, 7, "b");
    screen.box(x - 2, 0, 7, 1, "e");
    screen.point(x - 4, 3, "a");
  }
  const camera = Math.max(0, t - 0.3) * 8;
  for (let x = 0; x < WIDTH; x++) {
    const depth = 13 + Math.round(1.2 * Math.cos((x + camera) * 0.2));
    screen.box(x, depth, 1, HEIGHT - depth, "d");
    screen.point(x, depth, "m");
    if (x % 4 === 0) screen.point(x, depth + 1, "c");
  }

  for (let i = 0; i < 5; i++) {
    const x = wrap(13 + i * 19 - camera, 96) - 8;
    if (i % 2 === 0) screen.sprite(x, 11 + i % 3, CORAL);
    else screen.line(x, 15, x + 3, 11, "e");
  }
  for (let i = 0; i < 4; i++) {
    const x = wrap(38 + i * 19 - t * (5 + i % 2), 92) - 4;
    const y = 2 + i % 3 * 3 + Math.sin(t * 2.1 + i) * 1.2;
    screen.sprite(x, y, JELLY);
  }

  const x = 8 + t * 8.5;
  const y = 4 + Math.sin(t * 2.2) * 2.2;
  screen.sprite(x, y, SUB);
  for (let i = 0; i < 8; i++) {
    const age = wrap(t * 11 + i * 2.7, 15);
    screen.point(x - 2 - age, y + 3 - age * 0.55, i % 3 ? "e" : "h");
  }
  screen.sprite(60, 10, ["  e  ", " eje ", "ejhje", " eje ", "  e  "]);
  if (t > 4.2) {
    screen.flare(62, 11, "h");
    sparks(screen, 62, 11, t - 4.2, ["h", "j", "e"], 15);
    screen.line(x + 13, y + 3, 61, 10, "e");
  }
}

const CIRCUIT = [[5, 12], [16, 12], [16, 4], [31, 4], [31, 11], [45, 11], [45, 5], [63, 5], [63, 10]];
const TERMINALS = [[16, 4, 19], [45, 11, 55], [63, 10, 84]];
const WIRES = [
  [[5, 2], [12, 2], [12, 8], [25, 8]], [[3, 6], [8, 6], [8, 10]],
  [[21, 1], [34, 1], [34, 6], [40, 6]],
  [[23, 14], [37, 14], [37, 8]], [[47, 14], [55, 14], [55, 8], [59, 8]],
  [[53, 1], [68, 1], [68, 12], [65, 12]],
];
const CIRCUIT_LENGTH = CIRCUIT.slice(1).reduce((length, [x, y], index) =>
  length + Math.abs(x - CIRCUIT[index][0]) + Math.abs(y - CIRCUIT[index][1]), 0);

function signal(screen, t) {
  screen.box(0, 0, WIDTH, 1, "a");
  screen.box(0, 15, WIDTH, 1, "a");
  for (const wire of WIRES) {
    for (let index = 1; index < wire.length; index++) screen.line(...wire[index - 1], ...wire[index], "a");
    screen.point(...wire[wire.length - 1], "b");
  }
  for (let i = 0; i < 15; i++) {
    const x = 2 + i * 17 % 68;
    const y = 2 + i * 7 % 12;
    screen.point(x, y, i % 3 === 0 ? "b" : "a");
  }
  for (let i = 1; i < CIRCUIT.length; i++) screen.line(...CIRCUIT[i - 1], ...CIRCUIT[i], "b");
  const distance = Math.min(CIRCUIT_LENGTH, t * 20);
  let left = distance;
  let [x, y] = CIRCUIT[0];
  for (let i = 1; i < CIRCUIT.length; i++) {
    const [toX, toY] = CIRCUIT[i];
    const length = Math.abs(x - toX) + Math.abs(y - toY);
    const move = Math.min(length, left) / length;
    const spotX = blend(x, toX, move);
    const spotY = blend(y, toY, move);
    screen.line(x, y, spotX, spotY, "f");
    [x, y] = [spotX, spotY];
    left -= length;
    if (left < 0) break;
  }
  for (const [tx, ty, threshold] of TERMINALS) {
    const active = distance >= threshold;
    screen.box(tx - 1, ty - 1, 3, 3, active ? "g" : "c");
    screen.point(tx, ty, active ? "h" : "m");
    if (active) sparks(screen, tx, ty, (distance - threshold) / 20, ["h", "g", "m"], 11, 0.6);
  }
  screen.sprite(x - 1, y - 1, [" h ", "jgj", " h "]);
  if (distance === CIRCUIT_LENGTH) {
    screen.box(59, 8, 1, 5, "g");
    screen.box(67, 8, 1, 5, "g");
    screen.point(62, 11, "h");
    screen.point(64, 11, "h");
  }
}

function scene(id, name, style, action, seconds, poster, colors, paint) {
  return { id, name, style, action, duration: seconds * 1000, poster, header: palette(colors), paint };
}

export const SCENES = [
  scene("sky", "Sky Courier", "ROOFTOP PLATFORMER", "DELIVERED", 5.1, 1.0, {
    ".": "251c4b", a: "383364", b: "78456d", c: "b4586d", d: "252039", e: "fe8764",
    f: "9cfff0", g: "49acae", h: "fff4af", j: "ffbf7b", k: "443153", x: "e377ad",
  }, rooftop),
  scene("steel", "Steel Convoy", "DESERT TANK ARCADE", "SECTOR CLEAR", 4.8, 1.25, {
    ".": "1f261e", a: "3a3a4b", b: "7d5654", c: "745044", d: "322932", e: "bc815b",
    f: "609b89", g: "9dc498", h: "fff2bc", j: "eda56b", k: "4b3a3f", x: "ed7a58", q: "8f5c74",
  }, steel),
  scene("space", "Comet Patrol", "DEEP SPACE ARCADE", "BOOST CLEAR", 4.6, 1.2, {
    ".": "080b26", a: "23295a", b: "403a74", c: "756da0", f: "70a7ff",
    g: "5adeec", h: "e8fffc", j: "ffb977", k: "565883", x: "b885fa",
  }, space),
  scene("neon", "Neon Drift", "NIGHT RACING", "NIGHT RUN CLEAR", 5.0, 1.05, {
    ".": "111029", a: "2c184a", b: "4a265b", c: "231a39", d: "30283f", e: "85468a",
    f: "ffba62", g: "ed7858", h: "ffd581", j: "fff4b9", k: "554363", m: "4cc6c7", x: "f45a99",
  }, neon),
  scene("reef", "Reef Run", "DEEP SEA ARCADE", "SIGNAL FOUND", 5.0, 1.2, {
    ".": "0a2035", a: "276684", b: "1e506e", c: "163b58", d: "173042", e: "65bac3",
    f: "f4b95e", g: "ffc76a", h: "ebfbdb", j: "ffd989", k: "3f6477", m: "397f8a", x: "db6a9c",
  }, reef),
  scene("signal", "Signal Maze", "CIRCUIT MAZE", "LINK COMPLETE", 4.9, 2.1, {
    ".": "0d1425", a: "1e2b46", b: "3f4967", c: "555078", f: "c28a49",
    g: "ffd66d", h: "fff3bb", j: "8aefce", m: "7278a4",
  }, signal),
];

export function renderScene(scene, elapsedMs) {
  const screen = new Pixels();
  const seconds = clamp(elapsedMs, 0, scene.duration) / 1000;
  scene.paint(screen, seconds);
  return screen.bitmap(scene.header);
}
