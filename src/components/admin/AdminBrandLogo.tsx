import React from "react";

interface AdminBrandLogoProps {
  compact?: boolean;
}

export default function AdminBrandLogo({ compact = false }: AdminBrandLogoProps) {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      {/* Custom SVG Architectural "IS" Cube/Frame Monogram */}
      <div className="w-10 h-10 rounded-xl bg-[#141417] border border-[#C19B6C]/35 flex items-center justify-center shrink-0 shadow-[0_0_24px_-8px_rgba(193,155,108,0.45)]">
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-6 h-6"
          aria-hidden="true"
        >
          {/* Outer Architectural Isometric Frame */}
          <path
            d="M18 3.5L30.5 10.75V25.25L18 32.5L5.5 25.25V10.75L18 3.5Z"
            stroke="#C19B6C"
            strokeWidth="1.5"
            strokeLinejoin="round"
            strokeOpacity="0.85"
          />
          {/* Inner Architectural Divider Axis */}
          <path
            d="M18 3.5V10.5M18 25.5V32.5"
            stroke="#C19B6C"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeOpacity="0.45"
          />
          {/* Geometric "I" Pillar */}
          <path
            d="M12.25 12.25H15.25M13.75 12.25V23.75M12.25 23.75H15.25"
            stroke="#C19B6C"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Geometric "S" Frame Ribbon */}
          <path
            d="M24.25 13.75C24.25 12.6 23.15 12 21.5 12C19.65 12 18.6 12.8 18.6 14.15C18.6 15.65 20.1 16.25 21.85 16.8C23.55 17.35 24.5 18.1 24.5 19.7C24.5 21.35 23.2 22.35 21.25 22.35C19.45 22.35 18.3 21.6 18.15 20.4"
            stroke="#FAFAFA"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {!compact && (
        <div className="flex flex-col text-left">
          <span className="font-heading text-sm font-bold tracking-tight text-[#FAFAFA] leading-tight">
            Interior Solutions
          </span>
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#C19B6C] font-semibold mt-0.5">
            Executive CRM
          </span>
        </div>
      )}
    </div>
  );
}
