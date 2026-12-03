// src/components/auth/Sparkles.jsx
// Tiny glowing particles + star SVGs. scale3d for GPU path.
// Reduced-motion: auth-sparkle class disables animation.

import { useMemo } from "react";

const POSITIONS = [
  { x: 5,  y: 12 }, { x: 88, y: 8  }, { x: 15, y: 72 }, { x: 92, y: 65 },
  { x: 48, y: 5  }, { x: 3,  y: 45 }, { x: 72, y: 88 }, { x: 25, y: 32 },
  { x: 62, y: 18 }, { x: 80, y: 42 }, { x: 38, y: 78 }, { x: 10, y: 90 },
  { x: 95, y: 30 }, { x: 55, y: 95 }, { x: 20, y: 55 }, { x: 42, y: 22 },
  { x: 68, y: 58 }, { x: 85, y: 75 }, { x: 32, y: 15 }, { x: 78, y: 20 },
  { x: 12, y: 60 }, { x: 58, y: 40 }, { x: 90, y: 50 }, { x: 28, y: 85 },
  { x: 50, y: 70 }, { x: 7,  y: 28 }, { x: 70, y: 5  }, { x: 45, y: 50 },
];

const COLORS = [
  "#f97316", "#fbbf24", "#fb7185", "#fdba74",
  "#fcd34d", "#f43f5e", "#fed7aa", "#fde68a",
];

const STARS = [
  { x: 18, y: 20, delay: 0.5 }, { x: 76, y: 14, delay: 1.2 },
  { x: 8,  y: 68, delay: 2.1 }, { x: 91, y: 82, delay: 0.8 },
  { x: 52, y: 92, delay: 1.7 }, { x: 37, y: 48, delay: 3.0 },
];

const Sparkles = () => {
  const particles = useMemo(
    () =>
      POSITIONS.map((pos, i) => ({
        ...pos,
        size: 2 + (i % 4),
        color: COLORS[i % COLORS.length],
        delay: (i * 0.37) % 5,
        duration: 2.8 + (i % 5) * 0.6,
      })),
    []
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ zIndex: 1 }}
    >
      {particles.map((p, i) => (
        <div
          key={i}
          className="auth-sparkle"
          style={{
            position: "absolute",
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            borderRadius: "50%",
            background: p.color,
            boxShadow: `0 0 ${p.size * 3}px ${p.size}px ${p.color}88`,
            animation: `sparkle ${p.duration}s ease-in-out ${p.delay}s infinite`,
            willChange: "transform, opacity",
          }}
        />
      ))}

      {STARS.map((s, i) => (
        <svg
          key={i}
          className="auth-sparkle"
          style={{
            position: "absolute",
            left: `${s.x}%`,
            top: `${s.y}%`,
            animation: `sparkle ${3.2 + i * 0.4}s ease-in-out ${s.delay}s infinite`,
            willChange: "transform, opacity",
          }}
          width="10"
          height="10"
          viewBox="0 0 10 10"
          fill="none"
        >
          <path
            d="M5 0L5.8 3.8H9.5L6.5 6L7.6 9.8L5 7.5L2.4 9.8L3.5 6L0.5 3.8H4.2Z"
            fill="#f97316"
            fillOpacity="0.75"
          />
        </svg>
      ))}
    </div>
  );
};

export default Sparkles;
