"use client";

import * as React from "react";

export interface BrandList {
  image: string;
  lightimg: string;
  name: string;
}

export default function BrandSlider({ brandList }: { brandList: BrandList[] }) {
  return (
    <section className="mx-auto flex w-full max-w-[1040px] flex-col items-center gap-5 px-4 pb-8">
      <div className="flex w-full max-w-[740px] items-center gap-4">
        <span className="h-px flex-1 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
        <span className="text-xs font-medium text-zinc-300">Powered by 6 focused Groq AI engines</span>
        <span className="h-px flex-1 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
      </div>
      <div className="flex w-full items-center justify-center gap-10 overflow-hidden opacity-85">
        {brandList.map((brand) => (
          <img
            key={brand.name}
            src={brand.lightimg || brand.image}
            alt={brand.name}
            className="h-6 w-auto opacity-85 transition hover:opacity-100"
          />
        ))}
      </div>
    </section>
  );
}
