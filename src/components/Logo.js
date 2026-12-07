"use client";

import React from "react";
import Link from "next/link";

/**
 * Open Signal Ring Icon Mark for getNotify
 */
export function LogoIcon({ size = 28, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none ${className}`}
    >
      <rect
        x="2"
        y="2"
        width="96"
        height="96"
        rx="20"
        fill="#09090B"
        stroke="#27272A"
        strokeWidth="2"
      />
      <path
        d="M 65 54 A 19 19 0 1 1 46 35"
        stroke="#FAFAFA"
        strokeWidth="14"
        strokeLinecap="butt"
      />
      <circle cx="68" cy="32" r="9" fill="#FF4D1C" />
    </svg>
  );
}

/**
 * Full Brand Logo (Icon + Wordmark)
 */
export default function Logo({
  size = 28,
  withText = true,
  subtitle = null,
  href = "/",
  className = "",
}) {
  const content = (
    <div className={`flex items-center space-x-2.5 group ${className}`}>
      <div className="group-hover:scale-105 transition-transform">
        <LogoIcon size={size} />
      </div>
      {withText && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-sm tracking-tight text-white group-hover:text-neutral-100 transition-colors">
              getNotify
            </span>
          </div>
          {subtitle && (
            <span className="text-[10px] text-neutral-400 font-mono mt-0.5">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}
