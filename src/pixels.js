export const WIDTH = 72;
export const HEIGHT = 16;

export const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
export const wrap = (value, period) => ((value % period) + period) % period;
export const blend = (from, to, amount) => from + (to - from) * clamp(amount, 0, 1);

export class Pixels {
  constructor() {
    this.rows = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill("."));
  }

  point(x, y, color) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && x < WIDTH && y >= 0 && y < HEIGHT) this.rows[y][x] = color;
  }

  box(x, y, width, height, color) {
    x = Math.round(x);
    y = Math.round(y);
    const left = Math.max(0, x);
    const right = Math.min(WIDTH, x + width);
    if (left >= right) return;
    for (let row = Math.max(0, y); row < Math.min(HEIGHT, y + height); row++) {
      this.rows[row].fill(color, left, right);
    }
  }

  line(x, y, toX, toY, color) {
    const length = Math.max(Math.abs(toX - x), Math.abs(toY - y), 1);
    for (let i = 0; i <= length; i++) {
      this.point(x + (toX - x) * i / length, y + (toY - y) * i / length, color);
    }
  }

  sprite(x, y, rows, mirror = false) {
    x = Math.round(x);
    y = Math.round(y);
    for (let row = 0; row < rows.length; row++) {
      const pixels = rows[row];
      for (let col = 0; col < pixels.length; col++) {
        const color = pixels[col];
        if (color !== " ") this.point(x + (mirror ? pixels.length - 1 - col : col), y + row, color);
      }
    }
  }

  disc(x, y, radius, color) {
    for (let dy = -radius; dy <= radius; dy++) {
      const half = Math.floor(Math.sqrt(radius * radius - dy * dy));
      this.box(x - half, y + dy, half * 2 + 1, 1, color);
    }
  }

  flare(x, y, color) {
    this.box(x - 1, y, 3, 1, color);
    this.box(x, y - 1, 1, 3, color);
  }

  bitmap(header) {
    return header + this.rows.map((row) => row.join("")).join("\n");
  }
}

export function palette(colors) {
  const entries = Object.keys(colors);
  return "! XPM2\n" + WIDTH + " " + HEIGHT + " " + entries.length + " 1\n" +
    entries.map((color) => color + " c #" + colors[color]).join("\n") + "\n";
}

export function sparks(screen, x, y, age, colors, count, spread = 1) {
  if (age < 0 || age >= 0.9) return;
  for (let i = 0; i < count; i++) {
    const angle = i * 2.39996323;
    const velocity = (8 + i * 11 % 24) * spread;
    const px = x + Math.cos(angle) * velocity * age;
    const py = y + Math.sin(angle) * velocity * age * 0.58 + age * age * 4;
    screen.point(px, py, colors[(i + Math.floor(age * 7)) % colors.length]);
  }
}
