"use client";

import * as React from "react";
import { KoiPond } from "@/components/ui/koi-pond";

/** Tap the water to drop a ripple and startle the koi, then rest the pointer and watch them drift over. */
export default function KoiPondDemo() {
  return (
    <main className="relative h-screen min-h-[340px] w-full overflow-hidden" style={{ backgroundColor: "#ffffff", padding: "4%", boxSizing: "border-box" }}>
      <KoiPond demo style={{ width: "100%", height: "100%", minHeight: 0 }} />
    </main>
  );
}
