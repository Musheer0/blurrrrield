"use client";

import { useEffect, useRef, useState, useCallback } from "react";

const STAGES = [1 / 6, 1 / 10, 1 / 18];
const GLITCH_MS = 200;
const GLITCH_STEP_MS = 45;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function seededRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(list: T[]) {
  const result = [...list];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function buildLetter(
  char: string,
  size: number,
  font: string,
  color: string
) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", {
    willReadFrequently: true,
  })!;

  ctx.font = font;

  const pad = Math.ceil(size * 0.2);

  canvas.width = Math.ceil(ctx.measureText(char).width) + pad * 2;
  canvas.height = Math.ceil(size * 1.4);

  ctx.font = font;
  ctx.fillStyle = color;
ctx.textBaseline = "alphabetic";

const metrics = ctx.measureText(char);

const ascent = metrics.actualBoundingBoxAscent;
const descent = metrics.actualBoundingBoxDescent;

ctx.fillText(char, pad, ascent + size * 0.1);

  const { width, height } = canvas;
  const data = ctx.getImageData(0, 0, width, height).data;

  const stages = STAGES.map((fraction) => {
    const cell = Math.max(2, Math.round(size * fraction));
    const blocks: {
      x: number;
      y: number;
      cell: number;
      at: number;
    }[] = [];

    for (let y = 0; y < height; y += cell) {
      for (let x = 0; x < width; x += cell) {
        let alpha = 0;
        let count = 0;

        for (let py = y; py < Math.min(y + cell, height); py++) {
          for (let px = x; px < Math.min(x + cell, width); px++) {
            alpha += data[(py * width + px) * 4 + 3];
            count++;
          }
        }

        if (alpha / count > 80) {
          blocks.push({
            x,
            y,
            cell,
            at: Math.random(),
          });
        }
      }
    }

    return blocks;
  });

  return { canvas, pad, stages };
}

interface PixelRevealTextProps {
  text?: string;
  className?: string;
  gradient?: string[];
  letterDuration?: number;
  stagger?: number;
}

export function PixelRevealText({
  text = "PIXEL REVEAL",
  className = "text-7xl font-extrabold text-blue-700",
  gradient,
  letterDuration = 700,
  stagger = 110,
}: PixelRevealTextProps) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [run, setRun] = useState(0);
  const [finished, setFinished] = useState(false);

  const replay = useCallback(() => {
    setFinished(false);
    setRun((r) => r + 1);
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    const actualText = textRef.current;
    const canvas = canvasRef.current;

    if (!wrap || !actualText || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduced) {
      setFinished(true);
      return;
    }

    actualText.style.opacity = "0";
    canvas.style.opacity = "1";

    const chars = Array.from(text);

    const delays: number[] = [];

    shuffle(chars.map((_, i) => i)).forEach((index, turn) => {
      delays[index] = turn * stagger;
    });

  type Letter = ReturnType<typeof buildLetter> & {
  x: number;
  y: number;
};
    let letters: Letter[] = [];
    let elapsed = 0;
    let start: number | null = null;
    let frame = 0;
    let cancelled = false;
    let resizeObserver: ResizeObserver | undefined;

    const glitchBuffer = document.createElement("canvas");
    const glitchCtx = glitchBuffer.getContext("2d");

    let color = "";
    let fill: CanvasGradient | null = null;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = color;

      letters.forEach((letter, i) => {
        const p = (elapsed - delays[i]) / letterDuration;

        if (p <= 0) return;

        if (p >= 1) {
          ctx.drawImage(letter.canvas, letter.x, 0);
          return;
        }

        const step = p * STAGES.length;
        const stage = Math.min(
          Math.floor(step),
          STAGES.length - 1
        );

        const local = step - stage;

        letter.stages[stage].forEach((b) => {
          if (b.at < local * 1.5) {
            ctx.fillRect(
              letter.x + b.x,
              b.y,
              b.cell,
              b.cell
            );
          }
        });

        if (stage > 0) {
          letter.stages[stage - 1].forEach((b) => {
            if (b.at >= local) {
              ctx.fillRect(
                letter.x + b.x,
                letter.y+b.y,
                b.cell,
                b.cell
              );
            }
          });
        }
      });

      if (fill) {
        ctx.globalCompositeOperation = "source-in";
        ctx.fillStyle = fill;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.globalCompositeOperation = "source-over";
      }
    };

    const layout = () => {
      const dpr = window.devicePixelRatio || 1;

      // Actual text dimensions, not wrapper dimensions.
      const rect = actualText.getBoundingClientRect();

      if (!rect.width || !rect.height) return;

      const style = getComputedStyle(actualText);

      const size = parseFloat(style.fontSize) * dpr;

      color = style.color;

      const font = [
        style.fontStyle,
        style.fontWeight,
        `${size}px`,
        style.fontFamily,
      ].join(" ");

      // Canvas has exactly the same CSS dimensions as the text.
      canvas.width = Math.ceil(rect.width * dpr);
      canvas.height = Math.ceil(rect.height * dpr);

      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;

      ctx.font = font;

      // IMPORTANT: no independent centering.
      // Text begins at x = 0, matching the HTML text.
      const left = 0;

      fill = null;

      if (gradient && gradient.length > 1) {
        fill = ctx.createLinearGradient(
          left,
          0,
          rect.width * dpr,
          0
        );

        gradient.forEach((c, i) => {
          fill!.addColorStop(
            i / (gradient.length - 1),
            c
          );
        });
      }

      let prefix = "";

      const positions = chars.map((char) => {
        const x = ctx.measureText(prefix).width;
        prefix += char;
        return x;
      });

      letters = chars.map((char, i) => {
        const letter: Letter = {
          ...buildLetter(char, size, font, color),
          x: 0,
          y: 0,
        };

   letter.x = Math.round(positions[i] - letter.pad);
letter.y = Math.round(
  (rect.height * dpr - letter.canvas.height) / 2
);
        return letter;
      });

      draw();
    };

    // Tear the finished canvas into displaced pixel slices while the real
    // text fades in underneath, so the canvas -> DOM handoff has no hard cut.
    const applyGlitch = (step: number, fade: number) => {
      draw();

      if (
        !glitchCtx ||
        glitchBuffer.width !== canvas.width ||
        glitchBuffer.height !== canvas.height
      ) {
        if (!glitchCtx) return;
        glitchBuffer.width = canvas.width;
        glitchBuffer.height = canvas.height;
      }

      glitchCtx.clearRect(0, 0, glitchBuffer.width, glitchBuffer.height);
      glitchCtx.drawImage(canvas, 0, 0);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const rand = seededRandom(step * 2654435761 + 1);
      const dpr = window.devicePixelRatio || 1;
      const sliceH = Math.max(3, Math.round(4 * dpr));
      const maxShift = Math.round(6 * dpr);

      for (let y = 0; y < glitchBuffer.height; y += sliceH) {
        const h = Math.min(sliceH, glitchBuffer.height - y);
        const r = rand();

        if (r < 0.12) continue;

        const shift = r > 0.7 ? Math.round((rand() * 2 - 1) * maxShift) : 0;

        ctx.drawImage(
          glitchBuffer,
          0,
          y,
          glitchBuffer.width,
          h,
          shift,
          y,
          glitchBuffer.width,
          h
        );
      }

      canvas.style.opacity = String(fade);
      actualText.style.opacity = "1";
    };

    const revealEnd =
      Math.max(0, chars.length - 1) * stagger + letterDuration;
    const glitchEnd = revealEnd + GLITCH_MS;

    const animate = (now: number) => {
      if (cancelled) return;

      start ??= now;
      elapsed = now - start;

      if (elapsed >= revealEnd) {
        const t = clamp((elapsed - revealEnd) / GLITCH_MS, 0, 1);
        const step = Math.floor((elapsed - revealEnd) / GLITCH_STEP_MS);
        const fade = 1 - clamp((t - 0.55) / 0.45, 0, 1);
        applyGlitch(step, fade);
      } else {
        draw();
      }

      if (elapsed < glitchEnd) {
        frame = requestAnimationFrame(animate);
      } else {
        setFinished(true);
      }
    };

    const setup = async () => {
      const style = getComputedStyle(actualText);

      await document.fonts.load(
        `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`,
        text
      );

      if (cancelled) return;

      resizeObserver = new ResizeObserver(layout);
      resizeObserver.observe(actualText);

      layout();

      frame = requestAnimationFrame(animate);
    };

    setFinished(false);
    setup();

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
    };
  }, [
    text,
    className,
    gradient?.join(","),
    letterDuration,
    stagger,
    run,
  ]);

  return (
    <span
      ref={wrapRef}
      onClick={replay}
      className={`relative inline-block cursor-pointer ${className}`}
    >
      {/* Real selectable and accessible text */}
      <span
        ref={textRef}
        className="relative z-0 inline-block"
        style={{
          opacity: finished ? 1 : 0,
        }}
      >
        {text}
      </span>

      {/* Canvas exactly overlays the text */}
      {!finished && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none  pt-0.5 absolute left-0 top-0 z-10"
        />
      )}
    </span>
  );
}

export default PixelRevealText;