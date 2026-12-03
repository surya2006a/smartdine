// src/components/auth/Scooter.jsx
// Delivery scooter that rides along an SVG path using JavaScript + SVGPathElement.
// Works in Chrome, Firefox, and Safari — no CSS offset-path dependency.
// Respects prefers-reduced-motion.

import { useEffect, useRef } from "react";

const PATH_D =
  "M 80,420 C 180,380 280,200 400,180 C 520,160 600,300 720,260 C 840,220 920,150 1100,130";

const DURATION = 18000; // ms for one full lap

const prefersReducedMotion =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const Scooter = () => {
  const groupRef = useRef(null);
  const pathRef = useRef(null);
  const rafRef = useRef(null);
  const startRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const pathEl = pathRef.current;
    const groupEl = groupRef.current;
    if (!pathEl || !groupEl) return;

    const totalLength = pathEl.getTotalLength();

    const animate = (ts) => {
      if (!startRef.current) startRef.current = ts;
      const elapsed = ts - startRef.current;
      const t = (elapsed % DURATION) / DURATION;
      const dist = t * totalLength;

      const pt = pathEl.getPointAtLength(dist);
      const ptAhead = pathEl.getPointAtLength(Math.min(dist + 1, totalLength));

      const angle = Math.atan2(ptAhead.y - pt.y, ptAhead.x - pt.x) * (180 / Math.PI);

      // translate3d + rotate for GPU acceleration
      groupEl.style.transform = `translate3d(${(pt.x - 18).toFixed(1)}px, ${(pt.y - 14).toFixed(1)}px, 0) rotate(${angle.toFixed(1)}deg)`;

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="auth-scooter-group pointer-events-none absolute inset-0 overflow-hidden"
      style={{ zIndex: 3 }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1200 600"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Route path — visible dashed line */}
        <path
          ref={pathRef}
          d={PATH_D}
          className="auth-route-path"
          stroke="#f97316"
          strokeWidth="1.5"
          strokeDasharray="8 10"
          strokeOpacity="0.22"
          strokeLinecap="round"
          style={{ willChange: "auto" }}
        />

        {/* Scooter group — JS moves this via transform */}
        <g
          ref={groupRef}
          className="auth-scooter-group"
          style={{
            willChange: "transform",
            transformOrigin: "18px 14px",
          }}
        >
          <g transform="scale(0.52)">
            {/* rear wheel */}
            <circle cx="10" cy="42" r="10" fill="none" stroke="#92400e" strokeWidth="3" />
            <circle cx="10" cy="42" r="4" fill="#92400e" />
            {/* front wheel */}
            <circle cx="52" cy="42" r="10" fill="none" stroke="#92400e" strokeWidth="3" />
            <circle cx="52" cy="42" r="4" fill="#92400e" />
            {/* chassis */}
            <path
              d="M10 38 L20 22 L42 22 L52 38"
              fill="none"
              stroke="#f97316"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            {/* seat */}
            <rect x="20" y="18" width="22" height="6" rx="3" fill="#f97316" />
            {/* handlebar */}
            <line x1="46" y1="22" x2="56" y2="16" stroke="#92400e" strokeWidth="2.5" strokeLinecap="round" />
            {/* delivery box */}
            <rect x="4" y="18" width="14" height="12" rx="2" fill="#fbbf24" stroke="#d97706" strokeWidth="1.5" />
            <line x1="4" y1="24" x2="18" y2="24" stroke="#d97706" strokeWidth="1" />
            {/* exhaust puffs */}
            <circle cx="-4" cy="40" r="3" fill="white" fillOpacity="0.45" />
            <circle cx="-10" cy="38" r="2" fill="white" fillOpacity="0.28" />
          </g>
        </g>
      </svg>
    </div>
  );
};

export default Scooter;
