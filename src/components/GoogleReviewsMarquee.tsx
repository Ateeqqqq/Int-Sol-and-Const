"use client";

import React, { useState } from "react";
import { Pause, Play, Star, Quote, BadgeCheck } from "lucide-react";

interface GoogleReview {
  id: string;
  name: string;
  initials: string;
  projectContext: string;
  quote: string;
  rating: number;
  timeAgo: string;
}

const GOOGLE_REVIEWS: GoogleReview[] = [
  {
    id: "arjun-reddy",
    name: "Arjun Reddy",
    initials: "AR",
    projectContext: "Aparna Luxor, Kondapur — 4BHK Interiors",
    quote:
      "We brought Interior Solutions on board for our 4BHK at Aparna Luxor after comparing three studios in the city. What stood out most was how transparent the BOQ and material specs were from week one—no surprise add-ons mid-way. The fluted veneer wall paneling and warm lighting turned out even calmer than the 3D renders.",
    rating: 5,
    timeAgo: "2 weeks ago",
  },
  {
    id: "sneha-rao",
    name: "Sneha Rao",
    initials: "SR",
    projectContext: "Lansum Eldorado, Narsingi — 3BHK Turnkey",
    quote:
      "Handover happened right on schedule for our 3BHK at Lansum Eldorado. Their site supervisor kept us updated on WhatsApp with daily progress photos, and the kitchen hardware + wardrobe finishes still feel solid months after moving in.",
    rating: 5,
    timeAgo: "1 month ago",
  },
  {
    id: "vikramaditya-sharma",
    name: "Vikramaditya Sharma",
    initials: "VS",
    projectContext: "Aparna Cyber Heights, Osman Nagar — Modular & False Ceiling",
    quote:
      "Got our false ceiling, cove lighting, and modular wardrobes done at Aparna Cyber Heights. Rehan and the team listened patiently to small tweaks during execution instead of pushing rigid packages. Great value for the finish quality.",
    rating: 5,
    timeAgo: "3 weeks ago",
  },
  {
    id: "mohammed-fareed",
    name: "Mohammed Fareed",
    initials: "MF",
    projectContext: "Kokapet Villa — Villa Architecture & Interiors",
    quote:
      "We needed a cohesive look across a larger villa in Kokapet without making every room feel loud. Interior Solutions balanced stone, wood, and clean lines really well, and coordinated civil and interior work smoothly.",
    rating: 5,
    timeAgo: "1 month ago",
  },
  {
    id: "syed-ateeq-uddin",
    name: "Syed Ateeq Uddin",
    initials: "SU",
    projectContext: "Turnkey Civil & Interior Consultation — Hyderabad",
    quote:
      "Visited their Tolichowki office first to see finishes in person before committing. Practical layout suggestions, clear timelines, and straight talk on what works within budget versus where it's worth spending more.",
    rating: 5,
    timeAgo: "5 days ago",
  },
];

function GoogleMark({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

function ReviewCard({ review }: { review: GoogleReview }) {
  return (
    <div className="pr-5 sm:pr-6 shrink-0">
      <article className="group relative w-[310px] sm:w-[390px] lg:w-[420px] h-full flex flex-col justify-between rounded-2xl bg-[#FFFFFF] border border-black/[0.08] hover:border-[#C19B6C]/60 shadow-[0_12px_36px_-18px_rgba(26,26,26,0.12)] hover:shadow-[0_22px_50px_-15px_rgba(193,155,108,0.28)] p-6 sm:p-7 transition-all duration-300">
        {/* Subtle Champagne Gold Top Accent */}
        <div
          aria-hidden="true"
          className="absolute top-0 inset-x-8 h-[2px] bg-gradient-to-r from-transparent via-[#C19B6C]/60 to-transparent opacity-60 group-hover:opacity-100 transition-opacity"
        />

        <div>
          {/* Card Top Row: Stars & Google Verification */}
          <div className="flex items-center justify-between gap-3 mb-4">
            <div
              className="flex items-center gap-1"
              aria-label={`${review.rating} out of 5 stars`}
            >
              {Array.from({ length: review.rating }).map((_, idx) => (
                <Star
                  key={idx}
                  className="w-4 h-4 fill-[#C19B6C] text-[#C19B6C]"
                />
              ))}
            </div>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FAFAFA] border border-black/[0.06] text-[10px] font-mono uppercase tracking-wider text-[#1A1A1A]/70">
              <GoogleMark className="w-3.5 h-3.5" />
              <span>{review.timeAgo}</span>
            </div>
          </div>

          {/* Quote */}
          <div className="relative">
            <Quote
              aria-hidden="true"
              className="w-6 h-6 text-[#C19B6C]/25 mb-2"
            />
            <p className="font-sans text-sm sm:text-[15px] text-[#1A1A1A]/85 leading-relaxed">
              &ldquo;{review.quote}&rdquo;
            </p>
          </div>
        </div>

        {/* Reviewer Identity & Hyderabad Context */}
        <div className="mt-6 pt-4 border-t border-black/[0.06] flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#1A1A1A] text-[#C19B6C] font-heading font-bold text-xs flex items-center justify-center shrink-0 border border-[#C19B6C]/30">
            {review.initials}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="font-heading font-bold text-sm text-[#1A1A1A] truncate">
                {review.name}
              </h3>
              <BadgeCheck
                className="w-4 h-4 text-[#C19B6C] shrink-0"
                aria-label="Verified client"
              />
            </div>
            <p className="text-xs text-[#1A1A1A]/60 truncate mt-0.5">
              {review.projectContext}
            </p>
          </div>
        </div>
      </article>
    </div>
  );
}

export default function GoogleReviewsMarquee() {
  const [isPaused, setIsPaused] = useState(false);

  return (
    <section
      aria-label="Verified Google Reviews"
      className="w-full py-20 sm:py-28 bg-[#FAFAFA] text-[#1A1A1A] border-t border-black/[0.06] overflow-hidden"
    >
      {/* ====================================================================
          HEADER: Verified Google Reviews + 4.9★ Rating Summary + Toggle
          ==================================================================== */}
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 mb-12 sm:mb-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div>
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-[#C19B6C]" />
              <span className="text-[#C19B6C] text-xs uppercase tracking-[0.26em] font-mono font-semibold">
                Verified Google Reviews
              </span>
            </div>

            <h2 className="font-heading text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-[#1A1A1A] leading-[1.02]">
              Homeowner Stories{" "}
              <span className="font-light italic text-[#C19B6C]">
                Across Hyderabad
              </span>
            </h2>
            <p className="text-sm sm:text-base text-[#1A1A1A]/65 mt-3 max-w-2xl font-sans leading-relaxed">
              First-hand reviews from Interior Solutions &amp; Constructions clients across Kondapur, Narsingi, Osman Nagar, Kokapet, and Tolichowki.
            </p>
          </div>

          {/* Google 4.9★ Summary Badge + Play/Pause Accessibility Toggle */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-3.5 px-4 py-3 rounded-2xl bg-[#1A1A1A] text-white border border-black/10 shadow-lg">
              <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center shrink-0">
                <GoogleMark className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-heading font-extrabold text-lg leading-none tabular-nums">
                    4.9
                  </span>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-3.5 h-3.5 fill-[#C19B6C] text-[#C19B6C]"
                      />
                    ))}
                  </div>
                </div>
                <span className="block text-[10px] font-mono uppercase tracking-[0.18em] text-neutral-300 mt-1">
                  Google Client Rating · Hyderabad
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-pressed={isPaused}
              aria-label={isPaused ? "Play reviews marquee" : "Pause reviews marquee"}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white border border-black/[0.08] hover:border-[#C19B6C] text-xs font-mono uppercase tracking-wider font-semibold text-[#1A1A1A] shadow-sm transition-colors cursor-pointer"
            >
              {isPaused ? (
                <>
                  <Play className="w-3.5 h-3.5 text-[#C19B6C] fill-[#C19B6C]" />
                  <span>Play</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5 text-[#C19B6C]" />
                  <span>Pause</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ====================================================================
          SEAMLESS INFINITE AUTO-SCROLL MARQUEE TRACK
          ==================================================================== */}
      <div className="relative w-full">
        {/* Soft Left & Right Edge Fades */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-24 bg-gradient-to-r from-[#FAFAFA] to-transparent z-10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-24 bg-gradient-to-l from-[#FAFAFA] to-transparent z-10"
        />

        <div className="overflow-hidden py-3">
          <div
            className="flex w-max animate-marquee-scroll hover:[animation-play-state:paused] items-stretch"
            style={{
              animationPlayState: isPaused ? "paused" : undefined,
            }}
          >
            {/* First Set of 5 Verified Reviews */}
            {GOOGLE_REVIEWS.map((review) => (
              <ReviewCard key={`set1-${review.id}`} review={review} />
            ))}

            {/* Duplicated Set of 5 Reviews for Zero-Jump Loop */}
            {GOOGLE_REVIEWS.map((review) => (
              <ReviewCard key={`set2-${review.id}`} review={review} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
