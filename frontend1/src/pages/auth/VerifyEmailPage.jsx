import { useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { authApi } from "../../api/authApi";
import AuthShell, { Spinner } from "../../components/auth/AuthShell";

const VerifyEmailPage = () => {
  const navigate  = useNavigate();
  const location  = useLocation();
  const email     = location.state?.email ?? "";

  const [otp, setOtp]             = useState(Array(6).fill(""));
  const [loading, setLoading]     = useState(false);
  const [resending, setResending] = useState(false);
  const inputs = useRef([]);

  const handleChange = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[i] = val;
    setOtp(next);
    if (val && i < 5) inputs.current[i + 1]?.focus();
  };

  const handleKeyDown = (i, e) => {
    if (e.key === "Backspace" && !otp[i] && i > 0) {
      inputs.current[i - 1]?.focus();
    }
    if (e.key === "ArrowLeft" && i > 0) inputs.current[i - 1]?.focus();
    if (e.key === "ArrowRight" && i < 5) inputs.current[i + 1]?.focus();
  };

  // UX-only: paste full OTP into any box, fills all six
  const handlePaste = (e) => {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!text) return;
    e.preventDefault();
    const next = Array(6).fill("");
    for (let i = 0; i < text.length; i++) next[i] = text[i];
    setOtp(next);
    const focusIdx = Math.min(text.length, 5);
    inputs.current[focusIdx]?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otpStr = otp.join("");
    if (otpStr.length < 6) { toast.error("Enter the 6-digit OTP"); return; }
    setLoading(true);
    try {
      await authApi.verifyEmail({ email, otp: otpStr });
      toast.success("Email verified! You can now log in.");
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await authApi.resendOtp({ email });
      toast.success("New OTP sent to your email");
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Could not resend OTP");
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthShell
      title="Verify your email"
      subtitle={
        <>Enter the 6-digit code sent to <span className="font-semibold text-gray-800">{email}</span></>
      }
      icon={
        <svg aria-hidden="true" className="w-7 h-7 text-orange-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m2 7 10 6 10-6"/></svg>
      }
    >
      <form onSubmit={handleSubmit}>
        <div className="flex gap-1.5 sm:gap-2.5 justify-center mb-7" onPaste={handlePaste}>
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={(el) => (inputs.current[i] = el)}
              type="text"
              inputMode="numeric"
              autoComplete={i === 0 ? "one-time-code" : "off"}
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              aria-label={`Digit ${i + 1}`}
              className={`w-11 h-14 sm:w-12 sm:h-14 text-center text-xl font-bold bg-white/80 border-2 rounded-xl text-gray-900 transition-all duration-200 focus:outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-200/60 focus:scale-105 ${digit ? "border-orange-400 bg-orange-50/60" : "border-gray-200"}`}
            />
          ))}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl shadow-lg shadow-orange-500/30 hover:shadow-xl hover:shadow-orange-500/40 transform hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-200"
        >
          {loading && <Spinner />}
          {loading ? "Verifying…" : "Verify email"}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-gray-600">
        Didn't receive a code?{" "}
        <button
          title="Resend OTP"
          onClick={handleResend}
          disabled={resending}
          className="inline-flex items-center gap-1.5 text-orange-600 font-semibold hover:text-orange-700 hover:underline disabled:opacity-50 transition-colors"
        >
          {resending && <Spinner className="w-3.5 h-3.5" />}
          {resending ? "Sending…" : "Resend OTP"}
        </button>
      </div>
    </AuthShell>
  );
};

export default VerifyEmailPage;
