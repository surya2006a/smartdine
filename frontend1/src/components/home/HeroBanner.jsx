// src/components/home/HeroBanner.jsx
//
// Pure presentation. All dynamic content (greeting, restaurant name, prep
// time, delivery time, the "Browse menu" click handler) is passed in as
// props from HomePage.jsx — no logic, no API calls, no state lives here.

import "../layout/AppAnimations.css";

const prefersReducedMotion =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const HeroBanner = ({ greeting, subtitle, prepTime, deliveryTime, deliveryEnabled, onBrowseMenu }) => (
  <div
    className="relative overflow-hidden rounded-3xl mb-10 shadow-2xl shadow-orange-900/15"
    style={{ animation: prefersReducedMotion ? "none" : "slideUp 0.5s cubic-bezier(0.16,1,0.3,1)" }}
  >
    {/* Gradient base */}
    <div className="relative bg-gradient-to-br from-orange-500 via-orange-400 to-rose-400 px-6 py-12 sm:px-14 sm:py-16">
      {/* Decorative layer */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Glow blobs — layered for depth */}
        <div
          className="app-blob absolute -top-20 -right-14 w-72 h-72 rounded-full bg-amber-200/35 blur-3xl"
          style={{ animation: prefersReducedMotion ? "none" : "blobPulse 9s ease-in-out infinite" }}
        />
        <div
          className="app-blob absolute -bottom-24 left-6 w-64 h-64 rounded-full bg-rose-200/30 blur-3xl"
          style={{ animation: prefersReducedMotion ? "none" : "blobPulse2 11s ease-in-out infinite" }}
        />
        <div
          className="app-blob absolute top-8 left-1/3 w-40 h-40 rounded-full bg-white/15 blur-2xl"
          style={{ animation: prefersReducedMotion ? "none" : "blobPulse 13s ease-in-out infinite reverse" }}
        />

        {/* Soft clouds behind hero content */}
        <svg
          className="absolute -bottom-2 left-0 w-full opacity-25"
          viewBox="0 0 800 100"
          preserveAspectRatio="none"
          fill="white"
        >
          <ellipse cx="100" cy="80" rx="120" ry="30" />
          <ellipse cx="320" cy="70" rx="140" ry="35" />
          <ellipse cx="600" cy="85" rx="160" ry="28" />
        </svg>
        <svg
          className="absolute top-0 right-0 w-2/3 opacity-15"
          viewBox="0 0 500 120"
          preserveAspectRatio="none"
          fill="white"
        >
          <ellipse cx="380" cy="20" rx="130" ry="32" />
          <ellipse cx="220" cy="10" rx="100" ry="26" />
        </svg>

        {/* Sparkles — denser within the hero for extra polish */}
        {[
          { x: "12%", y: "18%", delay: 0 },
          { x: "85%", y: "12%", delay: 0.8 },
          { x: "92%", y: "55%", delay: 1.6 },
          { x: "70%", y: "78%", delay: 0.4 },
          { x: "30%", y: "70%", delay: 1.2 },
          { x: "55%", y: "22%", delay: 2.0 },
          { x: "8%",  y: "60%", delay: 0.6 },
        ].map((s, i) => (
          <span
            key={i}
            className="app-sparkle absolute w-1.5 h-1.5 rounded-full bg-white/85"
            style={{
              left: s.x,
              top: s.y,
              boxShadow: "0 0 8px 3px rgba(255,255,255,0.5)",
              animation: prefersReducedMotion ? "none" : `sparkle ${2.6 + i * 0.35}s ease-in-out ${s.delay}s infinite`,
              willChange: "transform, opacity",
            }}
          />
        ))}

        {/* Floating food illustrations — hover-reactive, layered depth */}
        <span
          className="app-food-item hidden sm:flex absolute items-center justify-center text-6xl cursor-default transition-transform duration-300 hover:scale-125 hover:-rotate-6"
          style={{
            right: "6%",
            top: "6%",
            opacity: 0.95,
            animation: prefersReducedMotion ? "none" : "floatA 7s ease-in-out infinite",
            willChange: "transform",
            filter: "drop-shadow(0 10px 16px rgba(0,0,0,0.12))",
          }}
        >
          🍕
        </span>
        <span
          className="app-food-item hidden sm:flex absolute items-center justify-center text-5xl cursor-default transition-transform duration-300 hover:scale-125 hover:rotate-6"
          style={{
            right: "23%",
            top: "52%",
            opacity: 0.9,
            animation: prefersReducedMotion ? "none" : "floatB 8.5s ease-in-out infinite",
            willChange: "transform",
            filter: "drop-shadow(0 10px 16px rgba(0,0,0,0.12))",
          }}
        >
          🍔
        </span>
        <span
          className="app-food-item hidden md:flex absolute items-center justify-center text-4xl cursor-default transition-transform duration-300 hover:scale-125"
          style={{
            right: "3%",
            bottom: "8%",
            opacity: 0.85,
            animation: prefersReducedMotion ? "none" : "floatA 6.5s ease-in-out 1s infinite",
            willChange: "transform",
            filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.1))",
          }}
        >
          🍟
        </span>
        <span
          className="app-food-item hidden lg:flex absolute items-center justify-center text-3xl cursor-default transition-transform duration-300 hover:scale-125 hover:-rotate-12"
          style={{
            right: "38%",
            top: "10%",
            opacity: 0.8,
            animation: prefersReducedMotion ? "none" : "floatB 9s ease-in-out 0.5s infinite",
            willChange: "transform",
            filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.1))",
          }}
        >
          🧁
        </span>

        {/* Decorative glass sticker badge */}
        <div
          className="hidden md:flex absolute items-center gap-1.5 right-[8%] bottom-[22%] bg-white/25 backdrop-blur-md border border-white/30 rounded-full px-3 py-1.5 text-white text-xs font-semibold shadow-lg"
          style={{ animation: prefersReducedMotion ? "none" : "badgePop 0.6s ease-out 0.3s both" }}
        >
          ⭐ Top rated
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-lg">
        <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2 drop-shadow-sm">
          {greeting}
        </h1>
        <p className="text-white/90 mb-4 sm:text-lg">{subtitle}</p>
        {prepTime != null && (
          <p className="text-sm text-white/85 mb-7 inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5">
            🕐 Prep: ~{prepTime}m
            {deliveryEnabled && ` · 🛵 Delivery: ~${deliveryTime}m`}
          </p>
        )}
        <div>
          <button
            onClick={onBrowseMenu}
            className="bg-white text-orange-600 font-semibold px-7 py-3 rounded-2xl shadow-lg shadow-black/10 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300"
          >
            Browse menu
          </button>
        </div>
      </div>
    </div>
  </div>
);

export default HeroBanner;
