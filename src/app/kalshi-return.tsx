"use client";

import { useEffect, useId, useRef, useState } from "react";

type KalshiData = {
  twr: number;
  points: number[];
  since?: string;
};

type LoadState =
  | { kind: "loading" }
  | { kind: "ready"; data: KalshiData }
  | { kind: "error" };

const WIDTH = 132;
const HEIGHT = 36;
const PAD_X = 3;
const PAD_Y = 4;

function buildSparkline(points: number[]) {
  const min = Math.min(0, ...points);
  const max = Math.max(0, ...points);
  const span = Math.max(max - min, 1);
  const innerW = WIDTH - PAD_X * 2;
  const innerH = HEIGHT - PAD_Y * 2;

  const toX = (i: number) => PAD_X + (i / (points.length - 1)) * innerW;
  const toY = (v: number) => PAD_Y + (1 - (v - min) / span) * innerH;

  const coords = points.map((v, i) => [toX(i), toY(v)] as const);
  const path = coords
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");
  const [lastX, lastY] = coords[coords.length - 1];
  const zeroY = toY(0);

  return { path, lastX, lastY, zeroY };
}

function formatTwr(twr: number) {
  const rounded = Math.round(twr);
  if (rounded > 0) return `+${rounded}%`;
  if (rounded < 0) return `\u2212${Math.abs(rounded)}%`;
  return "0%";
}

export function KalshiReturn() {
  const [state, setState] = useState<LoadState>({ kind: "loading" });
  const [pinned, setPinned] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  const tooltipId = useId();

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/kalshi", { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((data: KalshiData) => {
        if (
          typeof data?.twr === "number" &&
          Number.isFinite(data.twr) &&
          Array.isArray(data.points) &&
          data.points.length >= 2
        ) {
          setState({ kind: "ready", data });
        } else {
          setState({ kind: "error" });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ kind: "error" });
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!pinned) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setPinned(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPinned(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [pinned]);

  if (state.kind === "loading") {
    return (
      <span className="kalshi-return kalshi-return--loading" aria-label="Loading live return">
        …
      </span>
    );
  }

  if (state.kind === "error") {
    return <span className="kalshi-return kalshi-return--muted">—</span>;
  }

  const { data } = state;
  const negative = data.twr < 0;
  const { path, lastX, lastY, zeroY } = buildSparkline(data.points);

  return (
    <span
      ref={rootRef}
      className={`kalshi-return${negative ? " kalshi-return--neg" : ""}${pinned ? " is-open" : ""}`}
      data-no-bubble=""
    >
      <button
        type="button"
        className="kalshi-trigger"
        aria-describedby={tooltipId}
        aria-expanded={pinned}
        onClick={() => setPinned((open) => !open)}
      >
        {formatTwr(data.twr)}
      </button>
      <span id={tooltipId} role="tooltip" className="kalshi-tooltip">
        <svg
          className="kalshi-sparkline"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          width={WIDTH}
          height={HEIGHT}
          aria-hidden="true"
        >
          <line
            x1={PAD_X}
            y1={zeroY}
            x2={WIDTH - PAD_X}
            y2={zeroY}
            className="kalshi-baseline"
          />
          <path d={path} className="kalshi-line" />
          <circle cx={lastX} cy={lastY} r={2.2} className="kalshi-dot" />
        </svg>
        {data.since && <span className="kalshi-caption">{data.since} – now</span>}
      </span>
    </span>
  );
}
