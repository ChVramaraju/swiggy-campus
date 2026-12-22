"use client";

import { useMemo } from "react";

import { cn } from "@/lib/utils/cn";

interface DemoQrProps {
  value: string;
  size?: number;
  label?: string;
  className?: string;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Deterministic visual QR-style pass stamped explicitly as DEMO.
 * Do not represent this as a cryptographic payment or production pickup credential.
 */
export function DemoQr({ value, size = 180, label = "DEMO PASS", className }: DemoQrProps) {
  const modules = useMemo(() => {
    const dim = 21;
    const grid: boolean[][] = Array.from({ length: dim }, () => Array(dim).fill(false));

    const drawFinder = (r0: number, c0: number) => {
      for (let r = 0; r < 7; r += 1) {
        for (let c = 0; c < 7; c += 1) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const core = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[r0 + r]![c0 + c] = border || core;
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, dim - 7);
    drawFinder(dim - 7, 0);

    for (let i = 8; i < dim - 8; i += 1) {
      grid[6]![i] = i % 2 === 0;
      grid[i]![6] = i % 2 === 0;
    }

    let seed = hashSeed(value);
    for (let r = 0; r < dim; r += 1) {
      for (let c = 0; c < dim; c += 1) {
        const inFinder = (r < 8 && c < 8) || (r < 8 && c >= dim - 8) || (r >= dim - 8 && c < 8);
        if (inFinder || r === 6 || c === 6) continue;
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        grid[r]![c] = (seed >>> 24) % 100 > 46;
      }
    }
    return grid;
  }, [value]);

  const dim = modules.length;
  const cells: { x: number; y: number }[] = [];
  modules.forEach((row, r) =>
    row.forEach((active, c) => {
      if (active) cells.push({ x: c, y: r });
    })
  );

  return (
    <div
      className={cn(
        "inline-flex flex-col items-center gap-2 rounded-2xl border border-border-subtle bg-white p-4 text-neutral-900 shadow-sm",
        className
      )}
    >
      <svg
        role="img"
        aria-label={`${label}: ${value}`}
        width={size}
        height={size}
        viewBox={`-1 -1 ${dim + 2} ${dim + 2}`}
        className="block"
      >
        <rect x={-1} y={-1} width={dim + 2} height={dim + 2} fill="#ffffff" />
        {cells.map((cell) => (
          <rect
            key={`${cell.x}-${cell.y}`}
            x={cell.x}
            y={cell.y}
            width={0.94}
            height={0.94}
            rx={0.14}
            fill="#1c1917"
          />
        ))}
      </svg>
      <div className="flex flex-col items-center text-center">
        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-amber-900 uppercase">
          {label}
        </span>
        <span className="mt-1 font-mono text-xs font-semibold text-neutral-700">{value}</span>
      </div>
    </div>
  );
}
