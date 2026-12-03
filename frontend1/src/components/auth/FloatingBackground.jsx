// src/components/auth/FloatingBackground.jsx
// v3 — updated food items, more route paths, pink bottom-left tint, cloud elements.

import { useEffect, useRef } from "react";
import MouseParallax from "./MouseParallax";
import GlowBlobs from "./GlowBlobs";
import GlassBubbles from "./GlassBubbles";
import Sparkles from "./Sparkles";
import Scooter from "./Scooter";
import "./AuthAnimations.css";

const prefersReducedMotion =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ─── Food items — all sizes bumped ~15%, 4 new items added ─────────────── */
const FOOD_ITEMS = [
  // Far background (blurred)
  { src: "/assets/food/pizza.png",    pos: { left: "3%",   top: "8%"     }, size: 128, opacity: 0.72, rotation: -12, anim: "floatB",    delay: 0,   dur: 7,   blur: 1.5, zIndex: 2, cursorDepth: 3   },
  { src: "/assets/food/burger.png",   pos: { right: "4%",  top: "6%"     }, size: 118, opacity: 0.74, rotation:   8, anim: "floatA",    delay: 1,   dur: 8,   blur: 1.0, zIndex: 2, cursorDepth: 3   },
  { src: "/assets/food/noodles.png",  pos: { right: "2%",  bottom: "12%" }, size: 112, opacity: 0.68, rotation:  15, anim: "floatD",    delay: 2,   dur: 9.5, blur: 2.0, zIndex: 2, cursorDepth: 2.5 },
  { src: "/assets/food/taco.png",     pos: { left: "1%",   bottom: "10%" }, size: 100, opacity: 0.70, rotation: -20, anim: "floatC",    delay: 0.5, dur: 10,  blur: 1.5, zIndex: 2, cursorDepth: 2.5 },

  // Mid layer
  { src: "/assets/food/chicken.png",  pos: { left: "14%",  top: "48%"    }, size: 102, opacity: 0.82, rotation:   5, anim: "floatA",    delay: 1.5, dur: 7.5, blur: 0.5, zIndex: 3, cursorDepth: 5   },
  { src: "/assets/food/fries.png",    pos: { left: "30%",  top: "3%"     }, size:  92, opacity: 0.80, rotation:  -8, anim: "floatB",    delay: 0.8, dur: 6.5, blur: 0.5, zIndex: 3, cursorDepth: 5   },
  { src: "/assets/food/drink.png",    pos: { left: "4%",   top: "30%"    }, size:  96, opacity: 0.76, rotation:  -5, anim: "floatC",    delay: 2.5, dur: 8.5, blur: 0.8, zIndex: 3, cursorDepth: 4.5 },
  { src: "/assets/food/sandwich.png",  pos: { right: "8%",  top: "43%"    }, size:  94, opacity: 0.82, rotation:  12, anim: "floatD",    delay: 1.2, dur: 7,   blur: 0.5, zIndex: 3, cursorDepth: 5   },
  { src: "/assets/food/cookie.png",   pos: { right: "18%", bottom: "8%"  }, size:  88, opacity: 0.78, rotation: -18, anim: "floatA",    delay: 3,   dur: 9,   blur: 0.5, zIndex: 3, cursorDepth: 4   },

  // Close / front
  { src: "/assets/food/icecream.png", pos: { right: "3%",  bottom: "30%" }, size: 106, opacity: 0.90, rotation:   6, anim: "floatB",    delay: 0.2, dur: 6,   blur: 0,   zIndex: 4, cursorDepth: 8   },

  // Named items from user config
  { src: "/assets/food/cupcake.png", pos: { right: "25%", top: "4%"     }, size:  92, opacity: 0.72, rotation:  20, anim: "floatLeaf", delay: 0,   dur: 5.5, blur: 0,   zIndex: 4, cursorDepth: 8   },
  { src: "/assets/food/donut.png",    pos: { left: "22%",  bottom: "11%" }, size: 106, opacity: 0.62, rotation: -35, anim: "floatLeaf", delay: 1.8, dur: 6.5, blur: 0.5, zIndex: 3, cursorDepth: 5   },
  { src: "/assets/food/shake.png",      pos: { right: "32%", bottom: "6%"  }, size:  98, opacity: 0.58, rotation:  55, anim: "floatLeaf", delay: 3.5, dur: 7,   blur: 1,   zIndex: 2, cursorDepth: 3   },
  { src: "/assets/food/egg.png",    pos: { left: "18%",  top: "20%"    }, size: 106, opacity: 0.68, rotation: -25, anim: "floatLeaf", delay: 0.7, dur: 5,   blur: 0,   zIndex: 4, cursorDepth: 8   },
  { src: "/assets/food/chili.png",    pos: { right: "14%", top: "70%"    }, size:  52, opacity: 0.62, rotation:  40, anim: "floatLeaf", delay: 2.3, dur: 6,   blur: 0.5, zIndex: 3, cursorDepth: 5   },

  // 4 new additions to fill empty spaces
  { src: "/assets/food/nachos.png",   pos: { right: "24%",  top: "38%"  }, size:  96, opacity: 0.72, rotation: -10, anim: "floatB",    delay: 1.1, dur: 8,   blur: 0.5, zIndex: 3, cursorDepth: 5   },
  { src: "/assets/food/leaf.png",    pos: { right: "28%", top: "72%"    }, size:  88, opacity: 0.70, rotation:  18, anim: "floatA",    delay: 2.8, dur: 7.5, blur: 0.5, zIndex: 3, cursorDepth: 4.5 },
  { src: "/assets/food/sushi.png",    pos: { left: "42%",  top: "88%"    }, size: 100, opacity: 0.68, rotation:  -8, anim: "floatC",    delay: 0.4, dur: 9,   blur: 1,   zIndex: 2, cursorDepth: 3   },
  { src: "/assets/food/tomato.png",   pos: { left: "12%",   top: "68%"    }, size:  84, opacity: 0.65, rotation:  30, anim: "floatD",    delay: 3.2, dur: 8.5, blur: 1,   zIndex: 2, cursorDepth: 3   },
];

/* ─── Cloud shapes ──────────────────────────────────────────────────────── */
const CLOUDS = [
  { x: "2%",  y: "72%", w: 180, h: 80,  opacity: 0.22, delay: 0,   dur: 9  },
  { x: "0%",  y: "85%", w: 220, h: 90,  opacity: 0.16, delay: 2,   dur: 11 },
  { x: "12%", y: "78%", w: 140, h: 60,  opacity: 0.18, delay: 1,   dur: 8  },
  { x: "18%", y: "90%", w: 160, h: 65,  opacity: 0.13, delay: 3.5, dur: 10 },
  { x: "55%", y: "88%", w: 130, h: 55,  opacity: 0.12, delay: 1.8, dur: 12 },
];

const Cloud = ({ x, y, w, h, opacity, delay, dur }) => (
  <div
    className="auth-bubble"
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      opacity,
      animation: `bubbleRise ${dur}s ease-in-out ${delay}s infinite`,
      willChange: "transform, opacity",
      zIndex: 1,
      pointerEvents: "none",
    }}
  >
    <svg viewBox="0 0 220 90" fill="none" xmlns="http://www.w3.org/2000/svg" width={w} height={h}>
      <ellipse cx="110" cy="68" rx="100" ry="28" fill="white" fillOpacity="0.7" />
      <ellipse cx="70"  cy="52" rx="52"  ry="38" fill="white" fillOpacity="0.6" />
      <ellipse cx="130" cy="48" rx="58"  ry="42" fill="white" fillOpacity="0.65" />
      <ellipse cx="170" cy="60" rx="40"  ry="30" fill="white" fillOpacity="0.55" />
      <ellipse cx="45"  cy="65" rx="36"  ry="24" fill="white" fillOpacity="0.5" />
    </svg>
  </div>
);

/* ─── Delivery routes — denser, 8 paths ─────────────────────────────────── */
const DeliveryRoutes = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 overflow-hidden"
    style={{ zIndex: 2 }}
  >
    <svg
      width="100%" height="100%"
      viewBox="0 0 1200 700"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
    >
      <path className="auth-route-path"
        d="M -20,180 C 120,80 280,260 440,160 C 600,60 700,220 860,140 C 1000,70 1100,190 1220,120"
        stroke="#f97316" strokeWidth="1.8" strokeDasharray="10 14" strokeLinecap="round" strokeOpacity="0.22"
        style={{ animation: "dashFlow 8s linear infinite", willChange: "stroke-dashoffset" }} />
      <path className="auth-route-path"
        d="M -20,580 C 150,480 320,640 500,540 C 680,440 780,600 960,520 C 1100,460 1160,560 1230,500"
        stroke="#fb7185" strokeWidth="1.5" strokeDasharray="8 12" strokeLinecap="round" strokeOpacity="0.18"
        style={{ animation: "dashFlow2 11s linear infinite reverse", willChange: "stroke-dashoffset" }} />
      <path className="auth-route-path"
        d="M 50,680 C 180,550 260,420 380,340 C 500,260 580,380 700,300 C 820,220 940,280 1200,160"
        stroke="#fbbf24" strokeWidth="1.4" strokeDasharray="6 16" strokeLinecap="round" strokeOpacity="0.2"
        style={{ animation: "dashFlow 14s linear infinite", willChange: "stroke-dashoffset" }} />
      <path className="auth-route-path"
        d="M 200,20 C 280,80 340,160 460,100 C 580,40 660,180 780,90 C 900,0 1020,100 1200,60"
        stroke="#f97316" strokeWidth="1.2" strokeDasharray="5 18" strokeLinecap="round" strokeOpacity="0.15"
        style={{ animation: "dashFlow2 16s linear infinite", willChange: "stroke-dashoffset" }} />
      <path className="auth-route-path"
        d="M 600,700 C 700,600 820,680 920,580 C 1020,480 1060,620 1200,560"
        stroke="#fde68a" strokeWidth="1.3" strokeDasharray="7 13" strokeLinecap="round" strokeOpacity="0.2"
        style={{ animation: "dashFlow 10s linear infinite reverse", willChange: "stroke-dashoffset" }} />
      {/* 3 new paths for denser coverage */}
      <path className="auth-route-path"
        d="M 0,320 C 100,260 220,380 360,300 C 500,220 580,340 720,280 C 860,220 980,320 1200,240"
        stroke="#fb7185" strokeWidth="1.2" strokeDasharray="9 15" strokeLinecap="round" strokeOpacity="0.14"
        style={{ animation: "dashFlow 13s linear infinite", willChange: "stroke-dashoffset" }} />
      <path className="auth-route-path"
        d="M 100,500 C 200,430 350,520 480,450 C 610,380 700,480 840,420 C 980,360 1080,450 1200,400"
        stroke="#f97316" strokeWidth="1.1" strokeDasharray="6 20" strokeLinecap="round" strokeOpacity="0.13"
        style={{ animation: "dashFlow2 18s linear infinite", willChange: "stroke-dashoffset" }} />
      <path className="auth-route-path"
        d="M 0,80 C 80,140 200,60 320,120 C 440,180 520,80 680,140 C 840,200 940,80 1100,120 C 1150,140 1180,100 1220,110"
        stroke="#fbbf24" strokeWidth="1.0" strokeDasharray="4 22" strokeLinecap="round" strokeOpacity="0.12"
        style={{ animation: "dashFlow 20s linear infinite reverse", willChange: "stroke-dashoffset" }} />
    </svg>
  </div>
);

/* ─── Cursor-reactive food layer ─────────────────────────────────────────── */
const CursorReactiveLayer = ({ items }) => {
  const itemRefs = useRef([]);
  const mouseRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef(items.map(() => ({ x: 0, y: 0 })));

  useEffect(() => {
    if (prefersReducedMotion) return;
    const onMove = (e) => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      mouseRef.current = { x: e.clientX - cx, y: e.clientY - cy };
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    const lerp = (a, b, t) => a + (b - a) * t;
    let rafId;
    const tick = () => {
      items.forEach((item, i) => {
        const el = itemRefs.current[i];
        if (!el) return;
        const tx = (mouseRef.current.x / (window.innerWidth / 2)) * item.cursorDepth;
        const ty = (mouseRef.current.y / (window.innerHeight / 2)) * item.cursorDepth;
        currentRef.current[i].x = lerp(currentRef.current[i].x, tx, 0.06);
        currentRef.current[i].y = lerp(currentRef.current[i].y, ty, 0.06);
        el.style.transform = `translate3d(${currentRef.current[i].x.toFixed(2)}px, ${currentRef.current[i].y.toFixed(2)}px, 0)`;
      });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(rafId);
    };
  }, [items]);

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
      {items.map((item, i) => (
        <div
          key={i}
          ref={(el) => (itemRefs.current[i] = el)}
          style={{ position: "absolute", ...item.pos, zIndex: item.zIndex, willChange: "transform" }}
        >
          <img
            src={item.src}
            alt=""
            aria-hidden="true"
            draggable="false"
            className="auth-food-item"
            style={{
              width: item.size,
              height: item.size,
              objectFit: "contain",
              opacity: item.opacity,
              filter: item.blur > 0
                ? `blur(${item.blur}px) drop-shadow(0 8px 20px rgba(0,0,0,0.09))`
                : "drop-shadow(0 8px 20px rgba(0,0,0,0.09))",
              transform: `rotate(${item.rotation}deg)`,
              animation: `${item.anim} ${item.dur}s ease-in-out ${item.delay}s infinite`,
              willChange: "transform",
              userSelect: "none",
              pointerEvents: "none",
              display: "block",
            }}
          />
        </div>
      ))}
    </div>
  );
};

/* ─── Main component ─────────────────────────────────────────────────────── */
const FloatingBackground = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 overflow-hidden"
    style={{ zIndex: 0 }}
  >
    {/* Base gradient — stronger rose/pink in bottom-left */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `
          radial-gradient(ellipse 55% 45% at 0% 100%, #fda4af 0%, #fecdd3 35%, transparent 65%),
          radial-gradient(ellipse 40% 35% at 5% 80%,  #fb7185 0%, #fecdd3 40%, transparent 60%),
          linear-gradient(135deg, #fff7ed 0%, #ffedd5 22%, #fed7aa 48%, #fecdd3 72%, #ffe4e6 88%, #fff1f2 100%)
        `,
        zIndex: 0,
      }}
    />

    {/* Pink bottom-left overlay for extra warmth */}
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        width: "42%",
        height: "55%",
        background: "radial-gradient(ellipse at 0% 100%, #fb7185 0%, #fda4af 30%, transparent 65%)",
        opacity: 0.28,
        zIndex: 0,
        pointerEvents: "none",
      }}
    />

    <GlowBlobs />

    {/* Clouds — bottom-left cluster */}
    {CLOUDS.map((c, i) => (
      <Cloud key={i} {...c} />
    ))}

    <GlassBubbles />
    <DeliveryRoutes />
    <Sparkles />
    <Scooter />
    <CursorReactiveLayer items={FOOD_ITEMS} />

    <style>{`
      @media (max-width: 640px) {
        .auth-food-item { max-width: 64px !important; max-height: 64px !important; }
      }
    `}</style>
  </div>
);

export default FloatingBackground;
