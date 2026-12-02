"use client";

import dynamic from "next/dynamic";

// Loads cobe/WebGL only in the browser, in its own chunk, so it stays out of
// the hero's initial JS. The parent reserves the space, so there's no layout
// shift while it loads.
const LazyGlobe = dynamic(
  () => import("@/components/ui/globe").then((m) => m.Globe),
  { ssr: false },
);

export default LazyGlobe;
