"use client";

import * as React from "react";

export interface AvatarList {
  image: string;
}

export default function HeroSection({ avatarList }: { avatarList: AvatarList[] }) {
  return (
    <section className="relative z-10 mx-auto flex max-w-[920px] flex-col items-center px-4 py-20 text-center">
      <h1 className="text-[clamp(2.4rem,6.8vw,5.2rem)] font-bold leading-[1.04] tracking-tight text-white">
        Building smart minds
        <br />
        with <em className="font-serif italic font-normal text-zinc-100">thoughtful AI</em>
      </h1>
      <p className="mt-6 max-w-[640px] text-base leading-relaxed text-zinc-300 sm:text-lg">
        At EDUAI, learn faster with 6 live AI workspaces — instant tutoring, voice assistance, vision photo solving, and grounded document Q&amp;A.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
        <a
          href="#get-started"
          className="inline-flex items-center gap-3 rounded-full bg-zinc-100 py-2 pl-6 pr-2 text-sm font-semibold text-zinc-950 transition hover:-translate-y-0.5 hover:bg-white"
        >
          <span>Get Started</span>
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-zinc-950 text-zinc-100">↗</span>
        </a>
        <div className="inline-flex items-center gap-3.5">
          <div className="flex items-center">
            {avatarList.map((av, idx) => (
              <img
                key={av.image}
                src={av.image}
                alt={`Student ${idx + 1}`}
                className="-ml-2.5 h-9 w-9 rounded-full border-2 border-white/85 object-cover first:ml-0"
              />
            ))}
          </div>
          <div className="text-left">
            <div className="text-sm tracking-widest text-amber-500">★★★★★</div>
            <p className="text-xs font-medium text-zinc-300">Trusted by 1,000+ CBSE students</p>
          </div>
        </div>
      </div>
    </section>
  );
}
