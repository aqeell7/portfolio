"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { createScene, type SceneKind } from "@/lib/dither-scenes";

function readInk(): [number, number, number] {
  const c = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim() || "#F2F1EC";
  return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as [number, number, number];
}

// Light mode shows the scene by day, dark mode by night.
const readDay = () => document.documentElement.classList.contains("light");

export function SeaCanvas({ kind, label, className }: { kind: SceneKind; label: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof createScene> | null>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!ref.current) return;
    scene.current = createScene(ref.current, kind, readInk, readDay);
    return () => scene.current?.destroy();
  }, [kind]);

  // Re-colour the dots and switch day/night when the theme changes (after the new CSS variables apply).
  useEffect(() => {
    const id = requestAnimationFrame(() => scene.current?.repaint());
    return () => cancelAnimationFrame(id);
  }, [resolvedTheme]);

  return <canvas ref={ref} role="img" aria-label={label} className={className} />;
}
