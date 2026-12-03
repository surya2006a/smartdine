// Shared visual shell for every auth page. Update brand name/tagline here
// to roll changes across Login, Register, Forgot, Reset, and Verify.
import FloatingBackground from "./FloatingBackground";
import "./AuthAnimations.css";

const BRAND = {
  name: "F3",
  tagline: "Food for Foodies",
};

const BrandMark = ({ className = "w-7 h-7" }) => (
  <svg
    aria-hidden="true"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="white"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M15 11h.01M11 15h.01M16 16h.01M2 16l3-8 3 8M9 9l3-7 3 7M22 12l-2 6M5 22l5-10M17 22l-5-10" />
  </svg>
);

export const Spinner = ({ className = "w-4 h-4" }) => (
  <svg
    aria-hidden="true"
    className={`animate-spin ${className}`}
    viewBox="0 0 24 24"
    fill="none"
  >
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="4" />
    <path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
  </svg>
);

export const AuthShell = ({ title, subtitle, icon, children, footer }) => (
  <div className="relative min-h-screen flex items-center justify-center px-4 py-8 sm:py-12 overflow-hidden">
    {/* ── Animated background ── */}
    <FloatingBackground />

    <div className="relative w-full max-w-md animate-[fadeIn_0.5s_ease-out]" style={{ zIndex: 10 }}>
      {/* Branding — logo box removed, typography upgraded */}
      <div className="flex flex-col items-center mb-6">
  <span
    style={{
      fontFamily: "'Bebas Neue', 'Anton', 'Impact', sans-serif",
      // Increased from clamp(2.8rem, 6vw, 4rem) to clamp(3.8rem, 8vw, 5.5rem)
      fontSize: "clamp(3.8rem, 8vw, 5.5rem)",
      fontWeight: 900,
      letterSpacing: "0.04em",
      lineHeight: 1,
      background: "linear-gradient(135deg, #ea580c 0%, #f97316 50%, #e11d48 100%)",
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
      backgroundClip: "text",
      marginBottom: "0.25rem",
      display: "block",
    }}
  >
    {BRAND.name}
  </span>
  <span
    style={{
      fontFamily: "'Pacifico', 'Caveat', 'Dancing Script', cursive",
      // Increased from clamp(1.1rem, 2.5vw, 1.4rem) to clamp(1.6rem, 3.5vw, 2.2rem)
      fontSize: "clamp(1.6rem, 3.5vw, 2.2rem)",
      color: "#9a3412",
      opacity: 0.85,
      letterSpacing: "0.01em",
      display: "block",
    }}
  >
    {BRAND.tagline}
  </span>
</div>

      {/* Card — untouched */}
      <div className="bg-white/70 backdrop-blur-xl border border-white/60 rounded-3xl shadow-2xl shadow-orange-900/10 p-7 sm:p-10 transition-shadow duration-300 hover:shadow-orange-900/15 animate-[slideUp_0.45s_cubic-bezier(0.16,1,0.3,1)]">
        <div className={icon ? "text-center" : ""}>
          {icon && (
            <div className="mx-auto w-14 h-14 rounded-2xl bg-orange-100 flex items-center justify-center mb-4">
              {icon}
            </div>
          )}
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 mb-1.5">
            {title}
          </h1>
          {subtitle && <p className="text-sm text-gray-500 mb-7">{subtitle}</p>}
        </div>
        {children}
        {footer && <div className="mt-7">{footer}</div>}
      </div>
    </div>

    {/* Load display fonts from Google Fonts */}
    <link
      rel="stylesheet"
      href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Pacifico&display=swap"
    />

    {/* Local keyframes — unchanged */}
    <style>{`
      @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
      @keyframes slideUp { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: translateY(0) } }
      @keyframes popIn { 0% { opacity: 0; transform: scale(0.6) } 60% { opacity: 1; transform: scale(1.08) } 100% { transform: scale(1) } }
    `}</style>
  </div>
);

export default AuthShell;
