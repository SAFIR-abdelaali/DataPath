"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { Pause, Play } from "lucide-react";
import { useMotionOn } from "@/components/alive/motion-toggle";

/** The almond between the lids; `open` is how far each lid's control point sits from the middle. */
const lids = (open: number) => `M40 230 Q400 ${230 - open} 760 230 Q400 ${230 + open} 40 230 Z`;

const CLOSED = 4;
const OPEN = 300;
const WIDE = 390;

/** The lids: open most of the time, with one slow widening and one quick close per loop. */
const BLINK = [OPEN, OPEN, WIDE, OPEN, OPEN, CLOSED, OPEN];
const BLINK_TIMES = [0, 0.2, 0.36, 0.52, 0.9, 0.95, 1];
const BLINK_SECONDS = 9;

/**
 * The gaze swings left and right like a pendulum: fastest through the middle, slowing to a stop only
 * at each side, so it never pauses or jumps.
 */
const GAZE = [0, -105, 0, 105, 0];
const GAZE_SECONDS = 6;

const PHRASE = "Data is the art of observing";

/** Types the phrase, holds it, erases it and starts again. */
function Typed({ live }: { live: boolean }) {
  const [step, setStep] = useState(0);
  const HOLD = 30;
  // steps 0..n type, then hold, then n..0 erase
  const n = PHRASE.length;
  const cycle = n * 2 + HOLD;
  useEffect(() => {
    if (!live) return;
    const id = window.setInterval(() => setStep((x) => (x + 1) % cycle), 80);
    return () => window.clearInterval(id);
  }, [live, cycle]);
  const shown = !live ? n : step <= n ? step : step <= n + HOLD ? n : cycle - step;

  return (
    <p className="font-display text-ink m-0 mt-4 min-h-[2.6em] text-center text-[clamp(1.4rem,1rem+1.6vw,2.2rem)] font-semibold [text-shadow:0_0_24px_color-mix(in_oklab,var(--accent)_55%,transparent)]">
      <span className="sr-only">{PHRASE}</span>
      <span aria-hidden>
        {PHRASE.slice(0, shown)}
        {live && <span className="text-accent ml-0.5 animate-pulse">|</span>}
      </span>
    </p>
  );
}
/**
 * Three short strokes on the upper lid and three on the lower one. Each starts on the border itself
 * and points straight out from it, so they ride the lids as the eye opens and closes.
 */
const lashes = (open: number) =>
  [0.3, 0.5, 0.7]
    .flatMap((t) =>
      [-1, 1].map((side) => {
        const x = 40 + 720 * t;
        const y = 230 + side * open * 2 * t * (1 - t);
        // the outward normal of the lid's curve at t
        const slope = side * open * 2 * (1 - 2 * t);
        const length = Math.hypot(slope, 720);
        const dx = (side * -slope * 36) / length;
        const dy = (side * 720 * 36) / length;
        return `M${x.toFixed(1)} ${y.toFixed(1)} L${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`;
      }),
    )
    .join(" ");

const SPOKES = Array.from({ length: 48 }, (_, i) => i * 7.5);

const noSubscribe = () => () => {};

export function Eye() {
  const mounted = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  const [paused, setPaused] = useState(false);
  // Plays even when the system asks for reduced motion (owner decision, 2026-12-17), so the pause
  // button must always be there. The server and the paused state show a still, open eye.
  const motionOn = useMotionOn();
  const live = mounted && !paused && motionOn;
  const open = useMotionValue(OPEN);
  const lidPath = useTransform(open, lids);
  const lashPath = useTransform(open, lashes);
  useEffect(() => {
    if (!live) {
      open.set(OPEN);
      return;
    }
    const controls = animate(open, BLINK, {
      duration: BLINK_SECONDS,
      times: BLINK_TIMES,
      repeat: Infinity,
      ease: "easeInOut",
    });
    return () => controls.stop();
  }, [live, open]);
  const loop = { duration: BLINK_SECONDS, repeat: Infinity, ease: "easeInOut" } as const;
  const swing = {
    duration: GAZE_SECONDS,
    repeat: Infinity,
    ease: ["easeOut", "easeIn", "easeOut", "easeIn"],
  } as const;

  return (
    <div className="relative w-full">
      <svg
        viewBox="0 -20 800 500"
        className="mx-auto block h-auto w-full max-w-[32rem] overflow-visible drop-shadow-[0_0_38px_color-mix(in_oklab,var(--accent)_55%,transparent)]"
        role="img"
        aria-label="A large eye that opens wide, looks around and closes"
      >
        <defs>
          <radialGradient id="eye-white">
            <stop offset="0%" style={{ stopColor: "var(--eye-in)" }} />
            <stop offset="100%" style={{ stopColor: "var(--eye-out)" }} />
          </radialGradient>
          <radialGradient id="eye-iris">
            <stop offset="25%" stopColor="#02211e" />
            <stop offset="55%" stopColor="#2dd4bf" />
            <stop offset="80%" stopColor="#0e9aa7" />
            <stop offset="100%" stopColor="#0b4f52" />
          </radialGradient>
          <clipPath id="eye-opening">
            <motion.path d={lidPath} />
          </clipPath>
        </defs>

        <g clipPath="url(#eye-opening)">
          <rect width="800" height="460" fill="url(#eye-white)" />
          <motion.g
            animate={live ? { x: GAZE } : { x: 0 }}
            transition={live ? { ...swing, ease: [...swing.ease] } : { duration: 0 }}
          >
            <circle cx="400" cy="230" r="132" fill="url(#eye-iris)" />
            <g>
              {live && (
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  from="0 400 230"
                  to="360 400 230"
                  dur="40s"
                  repeatCount="indefinite"
                />
              )}
              {SPOKES.map((angle, i) => (
                <line
                  key={angle}
                  x1="400"
                  y1={i % 2 ? 160 : 172}
                  x2="400"
                  y2={i % 3 ? 112 : 126}
                  style={{ stroke: "var(--pupil-ring)" }}
                  strokeOpacity={i % 2 ? 0.55 : 0.25}
                  strokeWidth="2"
                  transform={`rotate(${angle} 400 230)`}
                />
              ))}
            </g>
            <motion.circle
              cx="400"
              cy="230"
              r="54"
              fill="#02060a"
              animate={live ? { r: [54, 66, 42, 54] } : { r: 54 }}
              transition={live ? { ...loop, times: [0, 0.34, 0.6, 1] } : { duration: 0 }}
            />
            <circle cx="450" cy="184" r="13" fill="#ffffff" fillOpacity="0.9" />
            {/* a tiny chart in the pupil that sparkles into view and fades away */}
            <motion.g
              style={{ transformOrigin: "50% 50%", transformBox: "fill-box" }}
              animate={
                live
                  ? { opacity: [0, 0.35, 0.15, 0.35, 0], scale: [0.6, 0.75, 0.68, 0.75, 0.6] }
                  : { opacity: 0.35, scale: 0.75 }
              }
              transition={live ? { duration: 2.6, repeat: Infinity, ease: "easeInOut" } : { duration: 0 }}
            >
              <g fill="#e6fffb">
                <rect x="378" y="234" width="10" height="16" rx="2" />
                <rect x="395" y="224" width="10" height="26" rx="2" />
                <rect x="412" y="214" width="10" height="36" rx="2" />
              </g>
              <path
                d="M380 220 L398 208 L415 198"
                fill="none"
                stroke="#e6fffb"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M422 189 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z" fill="#ffffff" />
            </motion.g>
          </motion.g>
        </g>

        <motion.path
          d={lidPath}
          fill="none"
          style={{ stroke: "var(--accent)" }}
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <motion.path
          d={lashPath}
          fill="none"
          style={{ stroke: "var(--accent)" }}
          strokeWidth="8"
          strokeLinecap="round"
        />
      </svg>
      <Typed live={live} />
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        className="border-line text-ink-muted hover:text-ink mx-auto grid size-9 place-items-center rounded-full border"
        aria-label={paused ? "Play the eye animation" : "Pause the eye animation"}
      >
        {paused ? <Play size={15} aria-hidden /> : <Pause size={15} aria-hidden />}
      </button>
    </div>
  );
}
