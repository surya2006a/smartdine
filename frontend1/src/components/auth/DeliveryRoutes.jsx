// src/components/auth/DeliveryRoutes.jsx
// Animated SVG dashed delivery route paths.
// auth-route-path class disables animation under prefers-reduced-motion.

const DeliveryRoutes = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 overflow-hidden"
    style={{ zIndex: 2 }}
  >
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 1200 700"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path className="auth-route-path"
        d="M -20,180 C 120,80 280,260 440,160 C 600,60 700,220 860,140 C 1000,70 1100,190 1220,120"
        stroke="#f97316" strokeWidth="1.8" strokeDasharray="10 14"
        strokeLinecap="round" strokeOpacity="0.22"
        style={{ animation: "dashFlow 8s linear infinite", willChange: "stroke-dashoffset" }}
      />
      <path className="auth-route-path"
        d="M -20,580 C 150,480 320,640 500,540 C 680,440 780,600 960,520 C 1100,460 1160,560 1230,500"
        stroke="#fb7185" strokeWidth="1.5" strokeDasharray="8 12"
        strokeLinecap="round" strokeOpacity="0.18"
        style={{ animation: "dashFlow2 11s linear infinite reverse", willChange: "stroke-dashoffset" }}
      />
      <path className="auth-route-path"
        d="M 50,680 C 180,550 260,420 380,340 C 500,260 580,380 700,300 C 820,220 940,280 1200,160"
        stroke="#fbbf24" strokeWidth="1.4" strokeDasharray="6 16"
        strokeLinecap="round" strokeOpacity="0.2"
        style={{ animation: "dashFlow 14s linear infinite", willChange: "stroke-dashoffset" }}
      />
      <path className="auth-route-path"
        d="M 200,20 C 280,80 340,160 460,100 C 580,40 660,180 780,90 C 900,0 1020,100 1200,60"
        stroke="#f97316" strokeWidth="1.2" strokeDasharray="5 18"
        strokeLinecap="round" strokeOpacity="0.15"
        style={{ animation: "dashFlow2 16s linear infinite", willChange: "stroke-dashoffset" }}
      />
      <path className="auth-route-path"
        d="M 600,700 C 700,600 820,680 920,580 C 1020,480 1060,620 1200,560"
        stroke="#fde68a" strokeWidth="1.3" strokeDasharray="7 13"
        strokeLinecap="round" strokeOpacity="0.2"
        style={{ animation: "dashFlow 10s linear infinite reverse", willChange: "stroke-dashoffset" }}
      />
    </svg>
  </div>
);

export default DeliveryRoutes;
