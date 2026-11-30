"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  BarChart2, Lock, Mail, User, Share2, ArrowRight, AlertCircle,
  CheckCircle2, Loader2, Eye, EyeOff, TrendingUp, ShieldCheck, Zap
} from "lucide-react";
import Image from "next/image";
import YouHodlerLogo from "@/components/common/YouHodlerLogo";

const inputCls = "hm-input hm-input-with-icon-left";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [fullName,        setFullName]        = useState("");
  const [username,        setUsername]        = useState("");
  const [email,           setEmail]           = useState("");
  const [password,        setPassword]        = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [referralCode,    setReferralCode]    = useState("");
  const [showPw,          setShowPw]          = useState(false);
  const [loading,         setLoading]         = useState(false);
  const [error,           setError]           = useState<string | null>(null);
  const [success,         setSuccess]         = useState<string | null>(null);

  useEffect(() => {
    const ref = searchParams.get("ref");
    if (ref) setReferralCode(ref);
  }, [searchParams]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(null); setSuccess(null);

    const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
    if (!cleanUsername || cleanUsername.length < 3) {
      setError("Username must be at least 3 alphanumeric characters.");
      setLoading(false);
      return;
    }

    const emailDomain = email.trim().toLowerCase().split("@")[1];
    if (
      !emailDomain ||
      emailDomain.endsWith(".invalid") ||
      emailDomain.endsWith(".test") ||
      emailDomain.endsWith(".example") ||
      emailDomain.includes("blockaid")
    ) {
      setError("Please provide a valid, active email address.");
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) { setError("Passwords do not match."); setLoading(false); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters."); setLoading(false); return; }

    const { data, error: signUpError } = await createClient().auth.signUp({
      email, password,
      options: { 
        data: { 
          full_name: fullName, 
          username: cleanUsername,
          referred_by_code: referralCode.trim() || null,
          status: "pending_approval",
        } 
      },
    });

    if (signUpError) {
      setError(signUpError.message); setLoading(false);
    } else {
      // Set status to pending_approval and dispatch activation pending email
      const newUserId = data.user?.id;
      if (newUserId) {
        try {
          await fetch("/api/auth/register-pending", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              userId: newUserId,
              email,
              fullName: fullName || cleanUsername,
            }),
          });
        } catch (err) {
          console.warn("Failed to set pending status & email:", err);
        }
      }

      setSuccess("Registration received! Your account is awaiting administrator review and activation. Redirecting…");
      setTimeout(() => {
        router.push("/pending-approval");
        router.refresh();
      }, 1500);
    }
  };

  const handleResendVerification = async () => {
    if (!email) return;
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const resData = await res.json();
      if (resData.success) {
        setSuccess("Verification email has been resent to " + email);
      } else {
        setError(resData.error || "Failed to resend verification email.");
      }
    } catch (err: any) {
      setError(err?.message || "Failed to resend email.");
    }
  };

  return (
    <form onSubmit={handleRegister} className="space-y-4">

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 flex items-start gap-2.5 text-red-600 text-[13px] font-medium">
          <AlertCircle className="w-4.5 h-4.5 flex-shrink-0 mt-0.5" /><span>{error}</span>
        </div>
      )}
      {success && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 space-y-2 text-emerald-700 text-[13px] font-medium">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4.5 h-4.5 flex-shrink-0 mt-0.5 text-emerald-600" />
            <span>{success}</span>
          </div>
          {email && (
            <div className="pl-7">
              <button
                type="button"
                onClick={handleResendVerification}
                className="text-xs text-emerald-800 underline hover:text-emerald-950 font-semibold cursor-pointer"
              >
                Didn&apos;t receive it? Click to resend verification email
              </button>
            </div>
          )}
        </div>
      )}

      {/* Full Name */}
      <div>
        <label htmlFor="fullName" className="block text-[11px] font-semibold text-zinc-700 mb-1.5 uppercase tracking-wider">Full Name</label>
        <div className="relative">
          <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
          <input id="fullName" type="text" required value={fullName} onChange={e => setFullName(e.target.value)} placeholder="John Doe" className={inputCls} />
        </div>
      </div>

      {/* Username */}
      <div>
        <label htmlFor="username" className="block text-[11px] font-semibold text-zinc-700 mb-1.5 uppercase tracking-wider">
          Username <span className="text-zinc-400 normal-case font-normal text-[11px]">(will be your unique referral handle)</span>
        </label>
        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono font-bold text-zinc-400 text-sm pointer-events-none select-none">@</span>
          <input 
            id="username" 
            type="text" 
            required 
            value={username} 
            onChange={e => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))} 
            placeholder="johndoe" 
            className={inputCls} 
          />
        </div>
        <p className="text-[10px] text-zinc-400 mt-1 font-mono">Your referral link will be: /register?ref={username ? username.toLowerCase() : "your_username"}</p>
      </div>

      {/* Email */}
      <div>
        <label htmlFor="email" className="block text-[11px] font-semibold text-zinc-700 mb-1.5 uppercase tracking-wider">Email Address</label>
        <div className="relative">
          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
          <input id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="investor@example.com" className={inputCls} />
        </div>
      </div>

      {/* Passwords */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="password" className="block text-[11px] font-semibold text-zinc-700 mb-1.5 uppercase tracking-wider">Password</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
            <input id="password" type={showPw ? "text" : "password"} required value={password}
              onChange={e => setPassword(e.target.value)} placeholder="••••••••••"
              className="hm-input hm-input-with-icon-left hm-input-with-icon-right" />
            <button type="button" onClick={() => setShowPw(!showPw)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 cursor-pointer">
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
        <div>
          <label htmlFor="confirm" className="block text-[11px] font-semibold text-zinc-700 mb-1.5 uppercase tracking-wider">Confirm</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
            <input id="confirm" type="password" required value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)} placeholder="••••••••••" className={inputCls} />
          </div>
        </div>
      </div>

      {/* Referral */}
      <div>
        <label htmlFor="referralCode" className="block text-[11px] font-semibold text-zinc-700 mb-1.5 uppercase tracking-wider">
          Referral Username / Code <span className="text-zinc-400 normal-case font-normal text-[11px]">(optional)</span>
        </label>
        <div className="relative">
          <Share2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
          <input id="referralCode" type="text" value={referralCode} onChange={e => setReferralCode(e.target.value)} placeholder="e.g. inviter_username" className={inputCls} />
        </div>
      </div>

      <button type="submit" disabled={loading}
        className="hm-btn hm-btn-primary w-full py-3 text-xs mt-2 cursor-pointer font-medium">
        {loading ? (
          <><Loader2 className="w-4.5 h-4.5 animate-spin" /><span>Creating Account…</span></>
        ) : (
          <><span>Create Investor Account</span><ArrowRight className="w-4.5 h-4.5" /></>
        )}
      </button>

      <div className="pt-4 border-t border-zinc-200 text-center">
        <p className="text-xs text-zinc-500 font-normal">
          Already registered?{" "}
          <Link href="/login" className="font-semibold text-zinc-950 hover:underline transition-colors">Sign In Here</Link>
        </p>
      </div>
    </form>
  );
}

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex">

      {/* ── Left Brand Panel ── */}
      <div className="hidden lg:flex w-[42%] bg-[#0E101D] flex-col justify-between p-12 relative overflow-hidden border-r border-[#232742]">
        
        {/* Pantera Generative Coordinate Grid & Ambient Topological Texture */}
        <div className="absolute inset-0 pointer-events-none select-none opacity-25">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="auth-grid-register" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#E2E4EC" strokeWidth="0.5" strokeOpacity="0.25" />
                <circle cx="40" cy="0" r="1" fill="#E9B737" fillOpacity="0.6" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#auth-grid-register)" />
          </svg>
        </div>
        <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-b from-[#E9B737]/15 to-transparent blur-3xl pointer-events-none" />

        <div className="absolute inset-0 bg-[radial-gradient(#232742_1px,transparent_1px)] [background-size:24px_24px] opacity-60 pointer-events-none" />

        {/* Logo */}
        <div className="relative z-10 flex items-center">
          <Link href="/">
            <YouHodlerLogo size="lg" variant="dark" />
          </Link>
        </div>

        <div className="relative z-10 space-y-8">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold text-[#E9B737] tracking-[0.2em] uppercase mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E9B737] animate-pulse" />
              <span>[ ONBOARDING PORTAL ]</span>
            </div>
            <h2 className="text-3xl font-black text-white leading-tight tracking-tight font-display uppercase">
              Start Building<br />Your Yield<br />Portfolio Today.
            </h2>
            <p className="text-zinc-400 text-sm mt-4 leading-relaxed font-sans">
              Open your institutional investor account in 60 seconds and start earning automated weekly returns.
            </p>
          </div>
          <div className="space-y-3">
            {[
              { icon: TrendingUp,  label: "Up to 15.0% weekly ROI across institutional tiers" },
              { icon: ShieldCheck, label: "Bank-grade cold-custody security & 256-bit encryption" },
              { icon: Zap,         label: "Instant settlements to any verified wallet address" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg bg-[#15182B] border border-[#232742] flex items-center justify-center flex-shrink-0 text-[#E9B737]">
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <span className="text-zinc-300 text-xs font-mono">{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 pt-6 border-t border-[#232742]">
          <div className="flex items-center gap-2 text-zinc-400 text-xs font-mono">
            <ShieldCheck className="w-3.5 h-3.5 text-[#E9B737]" />
            <span>Regulated platform · 124,500+ active investors</span>
          </div>
        </div>
      </div>

      {/* ── Right Form Panel ── */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-12 bg-[#fafafa] overflow-y-auto">
        <div className="w-full max-w-[420px]">

          <Link href="/" className="inline-flex items-center mb-8 lg:hidden">
            <YouHodlerLogo size="md" variant="light" />
          </Link>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-zinc-950 tracking-tight">Create your account</h1>
            <p className="text-zinc-500 text-xs mt-1.5 font-normal">Start building your automated yield portfolio</p>
          </div>

          <Suspense fallback={
            <div className="flex justify-center items-center py-12 text-zinc-400">
              <Loader2 className="w-6 h-6 animate-spin mr-2" /> Loading…
            </div>
          }>
            <RegisterForm />
          </Suspense>
        </div>
      </div>

    </div>
  );
}
