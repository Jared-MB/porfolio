"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

type CompareImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

type ImageCompareProps = {
  before: CompareImage;
  after: CompareImage;
  beforeLabel?: string;
  afterLabel?: string;
  sliderLabel?: string;
  className?: string;
};

export function ImageCompare({
  before,
  after,
  beforeLabel = "Antes",
  afterLabel = "Después",
  sliderLabel = "Comparar antes y después",
  className,
}: ImageCompareProps) {
  const [position, setPosition] = useState(50);

  const ratio = Math.max(
    before.height / before.width,
    after.height / after.width,
  );

  return (
    <figure
      className={cn(
        "group relative w-full select-none overflow-hidden rounded-lg border border-black/10 bg-white",
        className,
      )}
      style={{ aspectRatio: `1 / ${ratio}` }}
    >
      <Image
        src={after.src}
        alt={after.alt}
        width={after.width}
        height={after.height}
        draggable={false}
        className="absolute inset-0 size-full object-cover object-top"
      />
      <div
        className="absolute inset-0"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <Image
          src={before.src}
          alt={before.alt}
          width={before.width}
          height={before.height}
          draggable={false}
          className="size-full object-cover object-top"
        />
      </div>

      <span className="pointer-events-none absolute top-2 left-2 rounded bg-black/70 px-2 py-0.5 text-white text-xs">
        {beforeLabel}
      </span>
      <span className="pointer-events-none absolute top-2 right-2 rounded bg-black/70 px-2 py-0.5 text-white text-xs">
        {afterLabel}
      </span>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.2)]"
        style={{ left: `${position}%` }}
      >
        <div className="absolute top-1/2 left-1/2 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black text-white shadow-md ring-white/80 group-has-focus-visible:ring-2">
          <svg
            viewBox="0 0 24 24"
            className="size-5"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M9 6 3 12l6 6z" />
            <path d="m15 6 6 6-6 6z" />
          </svg>
        </div>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={position}
        onChange={(e) => setPosition(Number(e.currentTarget.value))}
        aria-label={sliderLabel}
        aria-valuetext={`${position}% ${beforeLabel.toLowerCase()}`}
        className="absolute inset-0 size-full cursor-ew-resize touch-pan-y appearance-none bg-transparent opacity-0"
      />
    </figure>
  );
}
