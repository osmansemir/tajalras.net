"use client";

import { useEffect, useRef } from "react";
import createGlobe, { COBEOptions } from "cobe";
import { useMotionValue, useSpring } from "motion/react";

import { cn } from "@/lib/utils";

const MOVEMENT_DAMPING = 1400;

const GLOBE_CONFIG: COBEOptions = {
  width: 800,
  height: 800,
  onRender: () => {},
  devicePixelRatio: 2,
  phi: 0,
  theta: 0.3,
  dark: 1,
  diffuse: 0.4,
  mapSamples: 10000,
  mapBrightness: 1.2,
  baseColor: [166 / 255, 124 / 255, 82 / 255],
  markerColor: [100 / 255, 200 / 255, 200 / 255],
  glowColor: [0.96078, 0.9451, 0.90196],
  markers: [
    { location: [23.424076, 53.847818], size: 0.08, color: [1, 0, 0] }, //UAE
    { location: [23.885942, 45.079162], size: 0.07 }, //Saudi
    { location: [15.179384, 39.782334], size: 0.05 }, //Eritrea
    { location: [9.145, 39.782334], size: 0.05 }, //Ethiopia
    { location: [35.86166, 104.195397], size: 0.05 }, //China
    { location: [12.862807, 30.217636], size: 0.05 }, //Sudan
    // { location: [145, 782334], size: 0.1 }, //
  ],
};

export function Globe({
  className,
  config = GLOBE_CONFIG,
}: {
  className?: string;
  config?: COBEOptions;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerInteracting = useRef<number | null>(null);
  const pointerInteractionMovement = useRef(0);

  const r = useMotionValue(0);
  const rs = useSpring(r, {
    mass: 1,
    damping: 30,
    stiffness: 100,
  });

  const updatePointerInteraction = (value: number | null) => {
    pointerInteracting.current = value;
    if (canvasRef.current) {
      canvasRef.current.style.cursor = value !== null ? "grabbing" : "grab";
    }
  };

  const updateMovement = (clientX: number) => {
    if (pointerInteracting.current !== null) {
      const delta = clientX - pointerInteracting.current;
      pointerInteractionMovement.current = delta;
      r.set(r.get() + delta / MOVEMENT_DAMPING);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Cap the pixel ratio: 3x screens would otherwise render 2.25x the pixels.
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let phi = 0;
    let width = canvas.offsetWidth;

    const onResize = () => {
      width = canvas.offsetWidth;
    };
    window.addEventListener("resize", onResize);

    const globe = createGlobe(canvas, {
      ...config,
      devicePixelRatio: dpr,
      width: width * dpr,
      height: width * dpr,
      onRender: (state) => {
        if (!pointerInteracting.current && !reduceMotion) phi += 0.005;
        state.phi = phi + rs.get();
        state.width = width * dpr;
        state.height = width * dpr;
      },
    });

    // Stop rendering frames while the globe is scrolled out of view.
    const observer = new IntersectionObserver(([entry]) => {
      globe.toggle(entry.isIntersecting);
    });
    observer.observe(canvas);

    const fadeIn = setTimeout(() => (canvas.style.opacity = "1"), 0);
    return () => {
      clearTimeout(fadeIn);
      observer.disconnect();
      globe.destroy();
      window.removeEventListener("resize", onResize);
    };
  }, [rs, config]);

  return (
    <div
      className={cn(
        "absolute inset-0 mx-auto aspect-square w-full max-w-[600px]",
        className,
      )}
    >
      <canvas
        className={cn(
          "size-full opacity-0 transition-opacity duration-500 [contain:layout_paint_size]",
        )}
        ref={canvasRef}
        onPointerDown={(e) => {
          pointerInteracting.current = e.clientX;
          updatePointerInteraction(e.clientX);
        }}
        onPointerUp={() => updatePointerInteraction(null)}
        onPointerOut={() => updatePointerInteraction(null)}
        onMouseMove={(e) => updateMovement(e.clientX)}
        onTouchMove={(e) =>
          e.touches[0] && updateMovement(e.touches[0].clientX)
        }
      />
    </div>
  );
}
