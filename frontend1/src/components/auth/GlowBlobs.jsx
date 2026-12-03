// src/components/auth/GlowBlobs.jsx
// Animated warm gradient orbs. Uses translate3d + will-change.
// Reduced-motion: CSS class auth-blob disables animation via AuthAnimations.css.

const BLOBS = [
  {
    style: { top: "-10%", left: "-8%", width: "45vw", height: "45vw", maxWidth: 520, maxHeight: 520 },
    bg: "radial-gradient(circle at 40% 40%, #fbbf24 0%, #f97316 45%, transparent 70%)",
    blur: 72, opacity: 0.38, anim: "blobPulse 11s ease-in-out infinite",
  },
  {
    style: { bottom: "-12%", right: "-10%", width: "50vw", height: "50vw", maxWidth: 580, maxHeight: 580 },
    bg: "radial-gradient(circle at 60% 60%, #fb7185 0%, #f43f5e 40%, transparent 68%)",
    blur: 80, opacity: 0.3, anim: "blobPulse2 14s ease-in-out infinite",
  },
  {
    style: { top: "30%", right: "5%", width: "30vw", height: "30vw", maxWidth: 360, maxHeight: 360 },
    bg: "radial-gradient(circle, #fed7aa 0%, #fdba74 50%, transparent 72%)",
    blur: 60, opacity: 0.4, anim: "blobPulse3 9s ease-in-out infinite",
  },
  {
    style: { top: "-5%", right: "20%", width: "22vw", height: "22vw", maxWidth: 280, maxHeight: 280 },
    bg: "radial-gradient(circle, #fecdd3 0%, #fda4af 55%, transparent 75%)",
    blur: 55, opacity: 0.35, anim: "blobPulse 16s ease-in-out infinite reverse",
  },
  {
    style: { bottom: "5%", left: "10%", width: "28vw", height: "28vw", maxWidth: 340, maxHeight: 340 },
    bg: "radial-gradient(circle, #fde68a 0%, #fbbf24 50%, transparent 72%)",
    blur: 65, opacity: 0.32, anim: "blobPulse2 12s ease-in-out infinite reverse",
  },
];

const GlowBlobs = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 overflow-hidden"
    style={{ zIndex: 0 }}
  >
    {BLOBS.map((b, i) => (
      <div
        key={i}
        className="auth-blob"
        style={{
          position: "absolute",
          ...b.style,
          background: b.bg,
          borderRadius: "50%",
          filter: `blur(${b.blur}px)`,
          opacity: b.opacity,
          animation: b.anim,
          willChange: "transform, opacity",
        }}
      />
    ))}
  </div>
);

export default GlowBlobs;
