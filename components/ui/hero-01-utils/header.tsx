"use client";

import * as React from "react";

export interface NavigationSection {
  title: string;
  href: string;
  isActive?: boolean;
}

export default function Header({ navigationData }: { navigationData: NavigationSection[] }) {
  return (
    <header className="relative z-20 mx-auto flex w-full max-w-[1040px] items-center justify-between px-4 py-3">
      <a href="#top" className="text-lg font-extrabold tracking-tight text-zinc-100">
        EDUAI.
      </a>
      <nav className="hidden items-center gap-1 md:flex" aria-label="Primary Navigation">
        {navigationData.map((item) => (
          <a
            key={item.title}
            href={item.href}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
              item.isActive ? "bg-white/10 text-white" : "text-zinc-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            {item.title}
          </a>
        ))}
      </nav>
      <a
        href="#get-started"
        className="inline-flex items-center gap-2 rounded-full bg-zinc-100 px-4 py-1.5 text-sm font-semibold text-zinc-950 transition hover:bg-white"
      >
        Let&apos;s Collaborate ↗
      </a>
    </header>
  );
}
