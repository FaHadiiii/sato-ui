const thresholds = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
];

interface PatternFrame {
  context: CanvasRenderingContext2D;
  image?: ImageData;
  width: number;
  height: number;
  phase: number;
  ink: string;
  pointer: { x: number; y: number };
  hover: boolean;
  pulse: number;
}

function dither({ context, image, phase, ink, pointer, hover, pulse }: PatternFrame) {
  if (!image) return;
  const { width, height, data } = image;
  const energy = Math.max(hover ? 0.24 : 0, pulse);
  for (let y = 0; y < height; y++) {
    const v = y / height;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      let ripple = 0;
      if (energy > 0) {
        const distance = Math.hypot(u - pointer.x, v - pointer.y);
        ripple = energy * Math.sin(distance * 24 - phase * 3) * Math.exp(-distance * 5);
      }
      const bend = Math.sin(u * 5 + v * 3 + phase) * 0.9;
      const wave = Math.sin(v * 11 + u * 5 + bend + phase + ripple * 4);
      const density = (wave + 1) * 0.33 + 0.04;
      const threshold = (thresholds[(y % 4) * 4 + x % 4] + 0.5) / 16;
      data[(y * width + x) * 4 + 3] = density > threshold ? 58 : 0;
    }
  }
  context.putImageData(image, 0, 0);
  context.globalCompositeOperation = "source-in";
  context.fillStyle = ink;
  context.fillRect(0, 0, width, height);
  context.globalCompositeOperation = "source-over";
}

function dotGrid({ context, width, height, phase, ink, pointer, hover, pulse }: PatternFrame) {
  context.clearRect(0, 0, width, height);
  context.fillStyle = ink;
  context.globalAlpha = 0.3;
  const spacing = 14;
  const pointerX = pointer.x * width;
  const pointerY = pointer.y * height;

  for (let y = spacing / 2; y < height; y += spacing) {
    for (let x = spacing / 2; x < width; x += spacing) {
      const dx = x - pointerX;
      const dy = y - pointerY;
      const distance = Math.hypot(dx, dy);
      const pull = hover ? 0.23 * Math.exp(-distance / 45) : 0;
      const ring = pulse * Math.sin(distance * 0.12 - phase * 6) * Math.exp(-distance / 80);
      const shift = pull + ring * 0.2;
      context.beginPath();
      context.arc(x + dx * shift, y + dy * shift, 1.1 + pull * 3 + Math.abs(ring), 0, Math.PI * 2);
      context.fill();
    }
  }
  context.globalAlpha = 1;
}

function waves({ context, width, height, phase, ink, pointer, hover, pulse }: PatternFrame) {
  context.clearRect(0, 0, width, height);
  context.strokeStyle = ink;
  context.globalAlpha = 0.25;
  context.lineWidth = 1;
  const pointerX = pointer.x * width;
  const pointerY = pointer.y * height;

  for (let row = -24; row <= height + 24; row += 9) {
    context.beginPath();
    for (let x = 0; x <= width + 4; x += 4) {
      const distance = Math.hypot(x - pointerX, row - pointerY);
      const influence = Math.exp(-distance / 58);
      const bend = (hover ? (row - pointerY) * 0.52 * influence : 0)
        + pulse * Math.sin(distance * 0.1 - phase * 6) * influence * 17;
      const y = row + Math.sin(x * 0.021 + row * 0.018 + phase) * 12
        + Math.sin(x * 0.038 - row * 0.012 - phase * 0.7) * 6 + bend;
      if (x === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.stroke();
  }
  context.globalAlpha = 1;
}

export const backgroundPatterns = { dither, "dot-grid": dotGrid, waves };
