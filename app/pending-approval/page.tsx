"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck, Clock, RefreshCw, LogOut, Mail, ArrowRight, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import YouHodlerLogo from "@/components/common/YouHodlerLogo";

export default function PendingApprovalPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [userName, setUserName] = useState("");
  const [isApproved, setIsApproved] = useState(false);

  useEffect(() => {
    checkStatus();
  }, []);

  const checkStatus = async () => {
    setChecking(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      setChecking(false);
      return;
    }

    setUserEmail(user.email || "");

    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, status, role, is_banned")
      .eq("id", user.id)
      .maybeSingle();

    if (profile) {
      setUserName(profile.full_name || "");
      if (profile.role === "admin" || (profile.status === "active" && !profile.is_banned)) {
        setIsApproved(true);
        setTimeout(() => {
          router.push("/dashboard");
          router.refresh();
        }, 1500);
      }
    }

    setLoading(false);
    setChecking(false);
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#08090C] text-white flex items-center justify-center p-4">
        <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#08090C] text-white flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
      
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.12)_0%,transparent_70%)] pointer-events-none" />

      {/* Brand Header */}
      <div className="mb-8 relative z-10">
        <Link href="/">
          <YouHodlerLogo size="lg" variant="dark" />
        </Link>
      </div>

      {/* Main Status Container */}
      <div className="w-full max-w-lg bg-[#0E1118]/90 border border-white/[0.08] rounded-3xl p-8 sm:p-10 shadow-[0_20px_60px_rgba(0,0,0,0.6)] backdrop-blur-2xl relative z-10 text-center space-y-6">
        
        {isApproved ? (
          <div className="space-y-4 py-4">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Account Approved!
            </h2>
            <p className="text-sm text-slate-300">
              Your profile has been activated by the administration desk. Redirecting to your investor portfolio…
            </p>
          </div>
        ) : (
          <>
            {/* Clock Icon & Status Badge */}
            <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mx-auto shadow-inner">
              <Clock className="w-8 h-8 animate-pulse" />
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-300 text-xs font-semibold uppercase tracking-wider font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              <span>Awaiting Administrator Activation</span>
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Registration Under Review
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-md mx-auto">
                Thank you for joining YouHodler{userName ? `, ${userName}` : ""}. To maintain institutional compliance and protect capital integrity, all new accounts are individually reviewed and activated by our desk before access is granted.
              </p>
            </div>

            {/* Email Notification Notice */}
            <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-4 text-left flex items-start gap-3.5">
              <div className="w-8 h-8 rounded-xl bg-blue-600/10 text-blue-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Mail className="w-4 h-4" />
              </div>
              <div className="text-xs leading-relaxed">
                <div className="font-semibold text-white">Confirmation Email Dispatched</div>
                <div className="text-slate-400 mt-0.5">
                  We have sent an acknowledgment to <strong className="text-slate-200">{userEmail || "your email"}</strong>. You will receive an automated activation link the moment your account is approved.
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={checkStatus}
                disabled={checking}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold uppercase tracking-wider transition-all shadow-[0_2px_10px_rgba(37,99,235,0.35)] flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${checking ? "animate-spin" : ""}`} />
                <span>{checking ? "Checking…" : "Check Activation Status"}</span>
              </button>

              <button
                type="button"
                onClick={handleSignOut}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.08] text-slate-300 text-xs font-semibold transition-all border border-white/[0.08] flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </>
        )}

      </div>

      {/* Footer Support Note */}
      <div className="mt-8 text-center text-xs text-slate-500 relative z-10">
        Questions about your application? Contact our compliance desk at{" "}
        <a href="mailto:support@youhodler.top" className="text-blue-400 hover:underline">
          support@youhodler.top
        </a>
      </div>

    </div>
  );
}
