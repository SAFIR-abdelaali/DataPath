// One frame of the small animated eye (header logo and browser-tab icon). It follows the landing
// eye's timing: open most of the time, one slow widening and one quick blink per loop, and a gaze
// that swings left and right like a pendulum.

const OPEN = 300;
const WIDE = 390;
const CLOSED = 4;
const BLINK = [OPEN, OPEN, WIDE, OPEN, OPEN, CLOSED, OPEN];
const TIMES = [0, 0.2, 0.36, 0.52, 0.9, 0.95, 1];
export const BLINK_SECONDS = 9;
const GAZE_SECONDS = 6;

const smooth = (x: number) => x * x * (3 - 2 * x);

/** How open the lids are at time `t` seconds (a control-point offset, as in the landing eye). */
function openness(t: number): number {
  const u = (t % BLINK_SECONDS) / BLINK_SECONDS;
  const i = TIMES.findIndex((time, k) => u >= time && u <= TIMES[k + 1]!);
  const from = TIMES[i]!;
  const span = TIMES[i + 1]! - from;
  return BLINK[i]! + (BLINK[i + 1]! - BLINK[i]!) * smooth((u - from) / span);
}

export interface EyeColors {
  /** The outline and the iris. */
  accent: string;
  /** The darker ring of the iris. */
  ring?: string;
  /** What the eye is filled with behind the iris. */
  eyeFill?: string;
  /** A rounded square behind the eye, when wanted. */
  background?: string;
}

/** Draws the eye into a square canvas context of `size` pixels, at time `t` in seconds. */
export function drawEye(ctx: CanvasRenderingContext2D, size: number, t: number, colors: EyeColors) {
  const { accent, ring = "#0e9aa7", eyeFill = "#061218", background } = colors;
  ctx.clearRect(0, 0, size, size);
  if (background) {
    ctx.fillStyle = background;
    ctx.beginPath();
    ctx.roundRect(0, 0, size, size, size * 0.27);
    ctx.fill();
  }

  const open = (openness(t) / OPEN) * 0.36 * size;
  const left = size * 0.07;
  const right = size * 0.93;
  const mid = size / 2;
  const lids = () => {
    ctx.beginPath();
    ctx.moveTo(left, mid);
    ctx.quadraticCurveTo(mid, mid - open, right, mid);
    ctx.quadraticCurveTo(mid, mid + open, left, mid);
    ctx.closePath();
  };

  ctx.save();
  lids();
  ctx.clip();
  ctx.fillStyle = eyeFill;
  ctx.fillRect(0, 0, size, size);
  const x = mid + Math.sin((t / GAZE_SECONDS) * Math.PI * 2) * size * 0.13;
  ctx.fillStyle = ring;
  ctx.beginPath();
  ctx.arc(x, mid, size * 0.21, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(x, mid, size * 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#02060a";
  ctx.beginPath();
  ctx.arc(x, mid, size * 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(x + size * 0.05, mid - size * 0.06, size * 0.035, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  lids();
  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.max(1.4, size * 0.07);
  ctx.lineJoin = "round";
  ctx.stroke();
}
