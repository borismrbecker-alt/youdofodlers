"use client";

import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import OverviewCards from "@/components/dashboard/OverviewCards";
import InvestmentsTable from "@/components/dashboard/InvestmentsTable";
import DepositModal from "@/components/dashboard/DepositModal";
import WithdrawModal from "@/components/dashboard/WithdrawModal";
import NewInvestmentModal from "@/components/dashboard/NewInvestmentModal";
import InvestmentDetailsModal from "@/components/dashboard/InvestmentDetailsModal";
import { Copy, Check, Sparkles, RefreshCw, X, CheckCircle2, AlertCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { getSiteUrl } from "@/lib/site-url";

interface UserProfile {
  id: string;
  email?: string;
  full_name?: string;
  deposit_wallet: number;
  interest_wallet: number;
  referral_code: string;
  role?: string;
}

const DEFAULT_PLANS = [
  { id: "plan-1", name: "Regular Package", min_amount: 500, max_amount: 2000, interest_rate: 2.5, return_type: "weekly", repeat_time: 8 },
  { id: "plan-2", name: "Silver Package", min_amount: 3000, max_amount: 5000, interest_rate: 4.0, return_type: "weekly", repeat_time: 12 },
  { id: "plan-3", name: "Gold Package", min_amount: 10000, max_amount: 20000, interest_rate: 6.0, return_type: "weekly", repeat_time: 16 },
  { id: "plan-4", name: "VIP Package", min_amount: 50000, max_amount: 200000, interest_rate: 10.0, return_type: "weekly", repeat_time: 24 },
  { id: "plan-5", name: "Ultimate Package", min_amount: 500000, max_amount: 3000000, interest_rate: 12.0, return_type: "weekly", repeat_time: 36 },
  { id: "plan-6", name: "Elites Package", min_amount: 5000000, max_amount: 20000000, interest_rate: 15.5, return_type: "weekly", repeat_time: 52 },
];

export default function DashboardPage() {
  const { t } = useLanguage();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [investments, setInvestments] = useState<any[]>([]);
  const [dbPlans, setDbPlans] = useState<any[]>([]);
  const [gateways, setGateways] = useState<any[]>([]);
  const [totalWithdrawnSum, setTotalWithdrawnSum] = useState(0);
  const [copiedRef, setCopiedRef] = useState(false);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [isInvestOpen, setIsInvestOpen] = useState(false);
  const [isReinvestOpen, setIsReinvestOpen] = useState(false);
  const [selectedInvForDetails, setSelectedInvForDetails] = useState<any | null>(null);

  // Reinvest Form state
  const [reinvestAmount, setReinvestAmount] = useState("");
  const [reinvesting, setReinvesting] = useState(false);
  const [reinvestMsg, setReinvestMsg] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const [isImpersonating, setIsImpersonating] = useState(false);

  const fetchDashboardData = useCallback(async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      return;
    }

    // Process any due investment payouts in the background
    try {
      await fetch("/api/cron/payouts", { method: "POST" });
    } catch {}

    const impersonatedId = typeof window !== "undefined" ? sessionStorage.getItem("impersonate_user_id") : null;
    const targetUserId = impersonatedId || user.id;
    if (impersonatedId) setIsImpersonating(true);

    try {
      const [profileRes, investRes, withdrawRes, plansRes, gatewaysRes] = await Promise.allSettled([
        supabase.from("profiles").select("*").eq("id", targetUserId).single(),
        supabase.from("user_investments").select("*, investment_plans(name, badge, capital_back)").eq("user_id", targetUserId),
        supabase.from("withdrawals").select("net_amount").eq("user_id", targetUserId).eq("status", "approved"),
        supabase.from("investment_plans").select("*").eq("is_active", true),
        supabase.from("gateways").select("*").eq("status", true),
      ]);

      if (gatewaysRes.status === "fulfilled" && gatewaysRes.value.data && gatewaysRes.value.data.length > 0) {
        setGateways(gatewaysRes.value.data);
      }

      if (plansRes.status === "fulfilled" && plansRes.value.data && plansRes.value.data.length > 0) {
        setDbPlans(
          plansRes.value.data.map((p: any) => ({
            id: p.id,
            name: p.name,
            min_amount: Number(p.min_amount),
            max_amount: Number(p.max_amount),
            interest_rate: Number(p.roi_percentage),
            return_type: "daily",
            repeat_time: p.total_payout_periods,
          }))
        );
      } else {
        setDbPlans(DEFAULT_PLANS);
      }

      if (profileRes.status === "fulfilled" && profileRes.value.data) {
        const p = profileRes.value.data;
        setProfile({
          id: p.id,
          email: p.email || (typeof window !== "undefined" ? sessionStorage.getItem("impersonate_user_email") : "") || user.email,
          full_name: p.full_name || (impersonatedId ? "Investor" : user.user_metadata?.full_name) || "Investor",
          deposit_wallet: Number(p.deposit_wallet || 0),
          interest_wallet: Number(p.interest_wallet || 0),
          referral_code: p.username || p.referral_code || "REF-789",
          role: p.role || "user",
        });
      }

      if (investRes.status === "fulfilled" && investRes.value.data && investRes.value.data.length > 0) {
        setInvestments(
          investRes.value.data.map((inv: any) => ({
            id: inv.id,
            planName: inv.investment_plans?.name || "Active Tier",
            badge: inv.investment_plans?.badge || "Active Package",
            capital_back: inv.investment_plans?.capital_back ?? true,
            amount: Number(inv.invest_amount || inv.amount || 0),
            dailyReturn: Number(inv.payout_per_period || inv.daily_return || 0),
            totalPayouts: inv.total_payout_periods || inv.total_payouts || 30,
            completedPayouts: inv.paid_periods || inv.payouts_completed || 0,
            total_profit_earned: Number(inv.total_profit_earned || 0),
            next_payout_at: inv.next_payout_at,
            nextPayout: inv.next_payout_at ? new Date(inv.next_payout_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Active",
            status: inv.status,
            created_at: inv.created_at,
          }))
        );
      } else {
        setInvestments([]);
      }

      if (withdrawRes.status === "fulfilled" && withdrawRes.value.data) {
        const sum = withdrawRes.value.data.reduce((acc: number, curr: any) => acc + Number(curr.net_amount || 0), 0);
        setTotalWithdrawnSum(sum);
      }
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleTransferEarnings = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(reinvestAmount);
    if (!amt || amt <= 0) return;

    if (!profile || profile.interest_wallet < amt) {
      setReinvestMsg({ text: "Insufficient Interest Wallet balance for transfer.", type: "error" });
      return;
    }

    setReinvesting(true);
    setReinvestMsg(null);

    const supabase = createClient();
    const newInterest = profile.interest_wallet - amt;
    const newDeposit = profile.deposit_wallet + amt;

    await supabase.from("profiles").update({
      interest_wallet: newInterest,
      deposit_wallet: newDeposit,
    }).eq("id", profile.id);

    const reinvestRef = "TRF-" + Math.random().toString(36).substring(2, 10).toUpperCase();
    await supabase.from("transactions").insert({
      user_id: profile.id,
      type: "admin_adjustment",
      wallet: "deposit_wallet",
      amount: amt,
      charge: 0,
      post_balance: newDeposit,
      description: `Transferred $${amt.toFixed(2)} from Interest Earnings to Deposit Wallet for compounding`,
      trx_ref: reinvestRef,
    });

    setReinvestMsg({ text: "Earnings transferred to Deposit Wallet successfully!", type: "success" });
    setTimeout(() => {
      setIsReinvestOpen(false);
      setReinvestAmount("");
      setReinvestMsg(null);
      fetchDashboardData();
    }, 1200);

    setReinvesting(false);
  };

  const referralLink = typeof window !== "undefined"
    ? `${window.location.origin}/register?ref=${profile?.referral_code || "ALPHA789"}`
    : `${getSiteUrl()}/register?ref=${profile?.referral_code || "ALPHA789"}`;

  const copyReferral = () => {
    navigator.clipboard.writeText(referralLink);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  const depositBal = Number(profile?.deposit_wallet || 0);
  const profitBal = Number(profile?.interest_wallet || 0);
  const totalInvested = investments.reduce((acc, curr) => acc + (curr.amount || 0), 0);
  const totalPortfolio = depositBal + profitBal + totalInvested;
  const totalDailyYield = investments.reduce((acc, curr) => acc + (curr.dailyReturn || 0), 0);
  const activeCount = investments.filter((i) => i.status === "active").length;

  const fmt = (n: number) =>
    n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  if (loading) {
    return (
      <DashboardLayout userEmail={profile?.email}>
        <div className="space-y-6 animate-pulse notranslate" translate="no">
          <div className="bg-white border border-[#E2E4EC] rounded-2xl p-6 h-32" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E2E4EC] rounded-xl p-5 h-28" />
            <div className="bg-white border border-[#E2E4EC] rounded-xl p-5 h-28" />
            <div className="bg-white border border-[#E2E4EC] rounded-xl p-5 h-28" />
            <div className="bg-white border border-[#E2E4EC] rounded-xl p-5 h-28" />
          </div>
          <div className="bg-white border border-[#E2E4EC] rounded-xl p-6 h-64" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userEmail={profile?.email}>
      <div className="space-y-6">

        {/* ── Clean Top Header & Actions ── */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-[#E2E4EC] rounded-2xl p-5 sm:p-6 shadow-xs">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 font-mono mb-1">
              <span>{t.overview?.welcomeBack || "Welcome back"},</span>
              <strong className="text-slate-900 font-bold">{profile?.full_name || "Investor"}</strong>
              <span className="text-slate-300">·</span>
              <button
                onClick={copyReferral}
                className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 px-2 py-0.5 rounded border border-slate-200 cursor-pointer transition-colors"
                title="Click to copy your referral link"
              >
                <span>@{profile?.referral_code || "investor"}</span>
                {copiedRef ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3 text-slate-400" />}
              </button>
            </div>
            
            <div className="flex items-baseline gap-3">
              <span className="text-3xl sm:text-4xl font-extrabold text-[#15182B] font-mono tracking-tight notranslate" translate="no">
                ${fmt(totalPortfolio)}
              </span>
              <span className="text-xs font-semibold text-slate-400 font-mono">
                {t.overview?.totalPortfolioValue || "Total Portfolio Value"}
              </span>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsDepositOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-[#15182B] hover:bg-[#0E101D] text-white text-xs font-bold font-mono transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
            >
              <span className="text-[#E9B737] font-extrabold">+</span>
              <span>{t.dashboard?.deposit || "Deposit"}</span>
            </button>

            <button
              onClick={() => setIsInvestOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-[#E9B737] hover:bg-[#D4A42C] text-[#15182B] text-xs font-bold font-mono transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
            >
              <span>⚡ {t.dashboard?.investNow || "Invest"}</span>
            </button>

            <button
              onClick={() => setIsWithdrawOpen(true)}
              className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-[#E2E4EC] text-xs font-bold font-mono transition-all shadow-xs cursor-pointer"
            >
              <span>{t.dashboard?.withdraw || "Withdraw"}</span>
            </button>

            {profitBal > 0 && (
              <button
                onClick={() => setIsReinvestOpen(true)}
                className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold font-mono transition-all cursor-pointer flex items-center gap-1"
                title="Transfer profits to deposit wallet"
              >
                <RefreshCw className="w-3 h-3 text-slate-500" />
                <span>{t.overview?.reinvest || "Reinvest"}</span>
              </button>
            )}
          </div>
        </div>

        {/* ── 4 Streamlined Metric Cards ── */}
        <OverviewCards
          depositBalance={depositBal}
          interestBalance={profitBal}
          totalInvested={totalInvested}
          totalWithdrawn={totalWithdrawnSum}
        />

        {/* ── Active Investments ── */}
        <InvestmentsTable
          investments={investments}
          onOpenInvest={() => setIsInvestOpen(true)}
          onSelectInvestment={(inv) => setSelectedInvForDetails(inv)}
        />

        {/* Reinvest / Internal Transfer Modal */}
        {isReinvestOpen && profile && (
          <div className="hm-modal-overlay">
            <div className="hm-modal max-w-md space-y-4">
              
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-md bg-[#15182B] border border-[#232742] flex items-center justify-center text-[#E9B737]">
                    <RefreshCw className="w-4 h-4 text-[#E9B737]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900 font-mono uppercase">Reinvest Interest Earnings</h3>
                    <p className="text-[11px] text-slate-400">Zero-fee internal wallet transfer</p>
                  </div>
                </div>
                <button onClick={() => setIsReinvestOpen(false)} className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-[#FAFAFA] border border-[#E2E4EC] rounded-lg p-3.5 text-xs text-slate-600 font-medium leading-relaxed font-sans">
                Transfer earnings from your <strong className="font-mono text-[#15182B]">${profile.interest_wallet.toFixed(2)}</strong> Interest Wallet to your Deposit Wallet to immediately compound into higher-tier investment plans.
              </div>

              {reinvestMsg && (
                <div className={`p-3 rounded-md text-xs flex items-center space-x-2 font-semibold ${
                  reinvestMsg.type === "success" ? "bg-emerald-50 border border-emerald-200 text-emerald-700" : "bg-rose-50 border border-rose-200 text-rose-700"
                }`}>
                  {reinvestMsg.type === "success" ? <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" /> : <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />}
                  <span>{reinvestMsg.text}</span>
                </div>
              )}

              <form onSubmit={handleTransferEarnings} className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider font-mono">Transfer Amount ($)</label>
                    <span className="text-[11px] text-slate-400 font-mono">Max: ${profile.interest_wallet.toFixed(2)}</span>
                  </div>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    max={profile.interest_wallet}
                    required
                    value={reinvestAmount}
                    onChange={(e) => setReinvestAmount(e.target.value)}
                    placeholder="100.00"
                    className="hm-input font-mono font-bold"
                  />
                </div>

                <button
                  type="submit"
                  disabled={reinvesting}
                  className="w-full py-2.5 rounded-md bg-[#15182B] hover:bg-[#0E101D] text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center justify-center space-x-2 font-mono uppercase tracking-wider"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-[#E9B737] ${reinvesting ? "animate-spin" : ""}`} />
                  <span>{reinvesting ? "Transferring Funds..." : "Transfer to Deposit Wallet"}</span>
                </button>
              </form>

            </div>
          </div>
        )}

        {/* Modals */}
        <DepositModal
          isOpen={isDepositOpen}
          gateways={gateways}
          onClose={() => setIsDepositOpen(false)}
          onSuccess={fetchDashboardData}
        />

        <WithdrawModal
          isOpen={isWithdrawOpen}
          interestBalance={profile?.interest_wallet || 0}
          depositBalance={profile?.deposit_wallet || 0}
          onClose={() => setIsWithdrawOpen(false)}
          onSuccess={fetchDashboardData}
        />

        <NewInvestmentModal
          isOpen={isInvestOpen}
          depositBalance={profile?.deposit_wallet || 0}
          interestBalance={profile?.interest_wallet || 0}
          plans={dbPlans.length > 0 ? dbPlans : DEFAULT_PLANS}
          onClose={() => setIsInvestOpen(false)}
          onSuccess={fetchDashboardData}
        />

        <InvestmentDetailsModal
          isOpen={!!selectedInvForDetails}
          investment={selectedInvForDetails}
          onClose={() => setSelectedInvForDetails(null)}
        />
      </div>
    </DashboardLayout>
  );
}
