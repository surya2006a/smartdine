// src/components/auth/GlassBubbles.jsx
// Soft transparent glass bubbles. translate3d + will-change throughout.
// Reduced-motion: auth-bubble class disables animation.

const BUBBLES = [
  { x: 8,  y: 15, size: 80,  delay: 0,   dur: 7,   anim: "bubbleRise"  },
  { x: 85, y: 10, size: 120, delay: 1.5, dur: 9,   anim: "bubbleRise2" },
  { x: 5,  y: 55, size: 60,  delay: 3,   dur: 6,   anim: "bubbleRise"  },
  { x: 90, y: 60, size: 90,  delay: 0.8, dur: 8,   anim: "bubbleRise2" },
  { x: 45, y: 5,  size: 50,  delay: 2.2, dur: 7.5, anim: "bubbleRise"  },
  { x: 20, y: 80, size: 100, delay: 4,   dur: 10,  anim: "bubbleRise2" },
  { x: 75, y: 82, size: 70,  delay: 1.1, dur: 6.5, anim: "bubbleRise"  },
  { x: 60, y: 30, size: 45,  delay: 3.5, dur: 8.5, anim: "bubbleRise2" },
  { x: 35, y: 60, size: 55,  delay: 0.3, dur: 7.2, anim: "bubbleRise"  },
];

const GlassBubbles = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 overflow-hidden"
    style={{ zIndex: 1 }}
  >
    {BUBBLES.map((b, i) => (
      <div
        key={i}
        className="auth-bubble"
        style={{
          position: "absolute",
          left: `${b.x}%`,
          top: `${b.y}%`,
          width: b.size,
          height: b.size,
          borderRadius: "50%",
          background:
            "radial-gradient(circle at 35% 35%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.08) 60%, transparent 100%)",
          border: "1px solid rgba(255,255,255,0.45)",
          backdropFilter: "blur(2px)",
          boxShadow:
            "inset 0 1px 4px rgba(255,255,255,0.6), 0 4px 16px rgba(249,115,22,0.06)",
          animation: `${b.anim} ${b.dur}s ease-in-out ${b.delay}s infinite`,
          willChange: "transform, opacity",
        }}
      />
    ))}
  </div>
);

export default GlassBubbles;
