// src/components/layout/AppBackground.jsx
//
// Full-page decorative background, owned by CustomerLayout so every
// customer-facing page (Home, Menu, Cart, Orders, Favorites, Profile,
// Addresses, Food Details, etc.) shares the exact same animated backdrop.
// `position: fixed` covers the full viewport at every scroll position —
// since it's fixed (not absolute), it does NOT need to match document
// height; it simply stays pinned behind all scrolling content, so there
// is no point at which a blank/white gap can appear further down the page.
//
// Individual pages must NOT render their own page-level background —
// they should only provide foreground content (white/glass cards) that
// sits on top of this. Purely decorative — aria-hidden, pointer-events-none
// throughout. Respects prefers-reduced-motion.

import { useMemo } from "react";
import "./AppAnimations.css";

const prefersReducedMotion =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Sparse, deliberately spread out — "not too crowded"
const FOOD_ITEMS = [
  { icon: "🍕", left: "4%",  top: "6%",   size: "2.4rem", opacity: 0.5, anim: "floatA", delay: 0,   dur: 8   },
  { icon: "🍔", right: "5%", top: "10%",  size: "2.2rem", opacity: 0.5, anim: "floatB", delay: 1,   dur: 9   },
  { icon: "🍟", left: "8%",  top: "38%",  size: "1.9rem", opacity: 0.45, anim: "floatA", delay: 2,  dur: 7.5 },
  { icon: "🍩", right: "7%", top: "34%",  size: "2rem",   opacity: 0.5, anim: "floatB", delay: 0.6, dur: 8.5 },
  { icon: "🥤", left: "3%",  top: "62%",  size: "2rem",   opacity: 0.45, anim: "floatA", delay: 1.6, dur: 9.5},
  { icon: "🍜", right: "4%", top: "58%",  size: "2.2rem", opacity: 0.45, anim: "floatB", delay: 2.4, dur: 8  },
  { icon: "🥗", left: "10%", top: "84%",  size: "1.8rem", opacity: 0.4, anim: "floatA", delay: 0.3, dur: 10 },
  { icon: "🌮", right: "9%", top: "82%",  size: "2rem",   opacity: 0.45, anim: "floatB", delay: 1.2, dur: 7  },
  { icon: "🧁", left: "22%", top: "16%",  size: "1.7rem", opacity: 0.4, anim: "floatA", delay: 2.8, dur: 8.8 },
  { icon: "🍪", right: "20%",top: "20%",  size: "1.6rem", opacity: 0.4, anim: "floatB", delay: 0.9, dur: 9.2 },
  { icon: "🍎", left: "18%", top: "70%",  size: "1.7rem", opacity: 0.4, anim: "floatA", delay: 1.9, dur: 8.3 },
];

const CLOUDS = [
  { x: "0%",  y: "20%", w: 180, h: 70, opacity: 0.18, delay: 0,   dur: 20 },
  { x: "70%", y: "8%",  w: 220, h: 85, opacity: 0.14, delay: 3,   dur: 24 },
  { x: "55%", y: "75%", w: 200, h: 80, opacity: 0.13, delay: 6,   dur: 22 },
  { x: "5%",  y: "88%", w: 160, h: 65, opacity: 0.16, delay: 1.5, dur: 26 },
];

const Cloud = ({ x, y, w, h, opacity, delay, dur }) => (
  <div
    className="app-blob"
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      opacity,
      animation: prefersReducedMotion ? "none" : `floatA ${dur}s ease-in-out ${delay}s infinite`,
      willChange: "transform",
    }}
  >
    <svg viewBox="0 0 220 90" fill="none" width={w} height={h}>
      <ellipse cx="110" cy="68" rx="100" ry="26" fill="white" fillOpacity="0.65" />
      <ellipse cx="70"  cy="50" rx="50"  ry="36" fill="white" fillOpacity="0.55" />
      <ellipse cx="130" cy="46" rx="56"  ry="40" fill="white" fillOpacity="0.6" />
      <ellipse cx="170" cy="58" rx="38"  ry="28" fill="white" fillOpacity="0.5" />
    </svg>
  </div>
);

const Sparkles = () => {
  const points = useMemo(
    () => [
      { x: 6,  y: 14 }, { x: 92, y: 9  }, { x: 14, y: 46 }, { x: 88, y: 40 },
      { x: 25, y: 76 }, { x: 78, y: 72 }, { x: 50, y: 5  }, { x: 45, y: 92 },
      { x: 3,  y: 80 }, { x: 95, y: 64 },
    ],
    []
  );

  return (
    <>
      {points.map((p, i) => (
        <span
          key={i}
          className="app-sparkle"
          style={{
            position: "absolute",
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: 3,
            height: 3,
            borderRadius: "50%",
            background: "#fb923c",
            boxShadow: "0 0 6px 2px rgba(251,146,60,0.5)",
            animation: prefersReducedMotion ? "none" : `sparkle ${2.8 + (i % 4) * 0.5}s ease-in-out ${(i * 0.4) % 3}s infinite`,
            willChange: "transform, opacity",
          }}
        />
      ))}
    </>
  );
};

const AppBackground = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none fixed inset-0 overflow-hidden"
    style={{ zIndex: -1 }}
  >
    {/* Base gradient — same family as the Login page */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        background:
          "linear-gradient(135deg, #fff7ed 0%, #ffedd5 20%, #fed7aa 42%, #fecdd3 68%, #ffe4e6 85%, #fff1f2 100%)",
      }}
    />

    {/* Glow blobs */}
    <div
      className="app-blob absolute -top-24 -left-20 w-80 h-80 rounded-full bg-orange-300/30 blur-3xl"
      style={{ animation: prefersReducedMotion ? "none" : "blobPulse 12s ease-in-out infinite" }}
    />
    <div
      className="app-blob absolute -bottom-28 -right-24 w-96 h-96 rounded-full bg-rose-300/25 blur-3xl"
      style={{ animation: prefersReducedMotion ? "none" : "blobPulse2 15s ease-in-out infinite" }}
    />
    <div
      className="app-blob absolute top-1/3 right-10 w-64 h-64 rounded-full bg-amber-200/25 blur-3xl"
      style={{ animation: prefersReducedMotion ? "none" : "blobPulse 10s ease-in-out infinite reverse" }}
    />

    {/* Clouds */}
    {CLOUDS.map((c, i) => <Cloud key={i} {...c} />)}

    {/* Sparkles */}
    <Sparkles />

    {/* Sparse floating food */}
    {FOOD_ITEMS.map((item, i) => (
      <span
        key={i}
        className="app-food-item hidden sm:inline-block absolute select-none"
        style={{
          left: item.left,
          right: item.right,
          top: item.top,
          fontSize: item.size,
          opacity: item.opacity,
          animation: prefersReducedMotion ? "none" : `${item.anim} ${item.dur}s ease-in-out ${item.delay}s infinite`,
          willChange: "transform",
          filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.06))",
        }}
      >
        {item.icon}
      </span>
    ))}
  </div>
);

export default AppBackground;
