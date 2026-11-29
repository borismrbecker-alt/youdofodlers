"use client";

import { useState } from "react";
import { X, TrendingUp, AlertCircle, Loader2, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getActiveUser } from "@/lib/auth/activeUser";
import { getPlanIntervalInfo } from "@/lib/plans/intervals";
import { parseCleanAmount } from "@/lib/utils/amount";

interface InvestmentPlan {
  id: string;
  name: string;
  min_amount: number;
  max_amount: number;
  interest_rate: number;
  return_type: string;
  repeat_time: number;
  payout_interval_hours?: number;
  interval_short?: string;
  interval_unit?: string;
}

interface NewInvestmentModalProps {
  isOpen: boolean;
  depositBalance: number;
  interestBalance?: number;
  plans: InvestmentPlan[];
  onClose: () => void;
  onSuccess: () => void;
}

export default function NewInvestmentModal({
  isOpen,
  depositBalance,
  interestBalance = 0,
  plans,
  onClose,
  onSuccess,
}: NewInvestmentModalProps) {
  const [selectedPlan, setSelectedPlan] = useState<InvestmentPlan | null>(plans[0] || null);
  const [walletType, setWalletType] = useState<"deposit_wallet" | "interest_wallet">("deposit_wallet");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentBalance = walletType === "deposit_wallet" ? depositBalance : interestBalance;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) { setError("Please select an investment plan."); return; }
    const numAmount = parseCleanAmount(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError("Please enter a valid investment amount.");
      return;
    }
    if (numAmount < selectedPlan.min_amount || numAmount > selectedPlan.max_amount) {
      setError(`Amount must be between $${selectedPlan.min_amount.toLocaleString()} and $${selectedPlan.max_amount.toLocaleString()} for the ${selectedPlan.name} plan.`);
      return;
    }
    if (numAmount > currentBalance) {
      setError(`Insufficient balance. Available in selected wallet: $${currentBalance.toLocaleString()}`);
      return;
    }

    setLoading(true);
    setError(null);

    const supabase = createClient();
    const activeUser = await getActiveUser(supabase);
    if (!activeUser) { setError("Session expired. Please log in again."); setLoading(false); return; }

    const { data: rpcResult, error: rpcError } = await supabase.rpc("process_investment_rpc", {
      p_user_id: activeUser.id,
      p_plan_id: selectedPlan.id,
      p_amount: numAmount,
      p_wallet_type: walletType,
    });

    if (rpcError || (rpcResult && !rpcResult.success)) {
      setError(rpcError?.message || rpcResult?.message || "Failed to process investment.");
      setLoading(false);
      return;
    }

    // Dispatch investment confirmation email via Resend
    fetch("/api/email/notification", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "investment_started",
        to: activeUser.email,
        name: activeUser.full_name,
        planName: selectedPlan.name,
        amount: numAmount,
        roiPercentage: selectedPlan.interest_rate,
        totalPeriods: selectedPlan.repeat_time,
      }),
    }).catch((err) => console.warn("Investment email error:", err));

    setLoading(false);
    onSuccess();
    onClose();
  };

  const cleanNum = parseCleanAmount(amount);
  const dailyRoi = selectedPlan && cleanNum > 0
    ? (cleanNum * selectedPlan.interest_rate) / 100
    : null;

  return (
    <div className="hm-modal-overlay">
      <div className="hm-modal max-w-xl">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <X className="w-4.5 h-4.5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-md bg-[#15182B] border border-[#232742] flex items-center justify-center text-[#E9B737]">
            <TrendingUp className="w-5 h-5 text-[#E9B737]" />
          </div>
          <div>
            <h3 className="text-[17px] font-extrabold text-[#15182B] font-mono uppercase">Invest in Plan</h3>
            <p className="text-[12px] text-slate-400 mt-0.5">Subscribe to algorithmic yield compounding</p>
          </div>
        </div>

        {error && (
          <div className="mb-5 bg-rose-50 border border-rose-200 rounded-lg p-3 flex items-center gap-2.5 text-rose-700 text-[13px] font-medium">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form noValidate onSubmit={handleSubmit} className="space-y-5">

          {/* Plan Selector */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest font-mono">
                Select Investment Tier ({plans.length})
              </label>
              {selectedPlan && (
                <span className="text-[11px] font-bold text-[#15182B] font-mono">
                  {selectedPlan.name} selected
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-48 overflow-y-auto p-1.5 border border-slate-200/80 rounded-lg bg-slate-50/60">
              {plans.map((p) => {
                const intervalInfo = getPlanIntervalInfo(p.payout_interval_hours, p.repeat_time);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPlan(p)}
                    className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                      selectedPlan?.id === p.id
                        ? "border-[#15182B] bg-[#15182B]/5 ring-2 ring-[#E9B737]/50 shadow-xs"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/80"
                    }`}
                  >
                    <p className="text-[13px] font-extrabold text-[#15182B] truncate font-mono">{p.name}</p>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-[15px] font-extrabold text-[#15182B] font-mono">{p.interest_rate}%</span>
                      <span className="text-[10px] font-medium text-slate-400 font-mono">{p.interval_short || intervalInfo.shortLabel}</span>
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1 flex justify-between font-mono">
                      <span>{p.repeat_time} {p.interval_unit || intervalInfo.periodUnit}</span>
                      <span className="font-semibold text-slate-700">${p.min_amount.toLocaleString()}–${p.max_amount.toLocaleString()}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Wallet */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2 font-mono">
              Pay From
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setWalletType("deposit_wallet")}
                className={`p-3.5 rounded-lg border text-left transition-all cursor-pointer ${
                  walletType === "deposit_wallet"
                    ? "border-[#15182B] bg-[#15182B]/5 ring-1 ring-[#E9B737]/60 shadow-xs"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <p className="text-[11px] font-semibold text-slate-500 font-mono">Deposit Wallet</p>
                <p className="text-[18px] font-extrabold text-[#15182B] mt-1 font-mono">${depositBalance.toLocaleString()}</p>
              </button>
              <button
                type="button"
                onClick={() => setWalletType("interest_wallet")}
                className={`p-3.5 rounded-lg border text-left transition-all cursor-pointer ${
                  walletType === "interest_wallet"
                    ? "border-[#15182B] bg-[#15182B]/5 ring-1 ring-[#E9B737]/60 shadow-xs"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <p className="text-[11px] font-semibold text-slate-500 font-mono">Interest Wallet</p>
                <p className="text-[18px] font-extrabold text-[#15182B] mt-1 font-mono">${interestBalance.toLocaleString()}</p>
              </button>
            </div>
          </div>

          {/* Amount */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest font-mono">
                Investment Amount (USD)
              </label>
              {selectedPlan && (
                <span className="text-[11px] text-slate-400 font-mono">
                  ${selectedPlan.min_amount.toLocaleString()} – ${selectedPlan.max_amount.toLocaleString()}
                </span>
              )}
            </div>
            <div className="relative">
              <input
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError(null);
                }}
                placeholder="e.g. 1000"
                className="hm-input font-mono font-bold text-base pr-16"
              />
              <button
                type="button"
                onClick={() => {
                  const maxAllowed = selectedPlan
                    ? Math.min(currentBalance, selectedPlan.max_amount)
                    : currentBalance;
                  setAmount(maxAllowed.toString());
                  setError(null);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded bg-[#15182B]/10 hover:bg-[#15182B] text-[#15182B] hover:text-white text-[11px] font-bold font-mono transition-colors cursor-pointer"
              >
                MAX
              </button>
            </div>
            {parseCleanAmount(amount) > 0 && (
              <p className="mt-1 text-[11px] text-emerald-700 font-mono font-semibold">
                Recognized amount: ${parseCleanAmount(amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
              </p>
            )}
          </div>

          {/* ROI Preview */}
          {selectedPlan && dailyRoi !== null && (
            <div className="bg-[#15182B] border border-[#232742] text-white rounded-lg p-4 space-y-2.5 shadow-md">
              <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#E9B737] mb-1 font-mono uppercase">
                <Sparkles className="w-3.5 h-3.5 text-[#E9B737]" />
                <span>Projected Yield Returns</span>
              </div>
              <div className="flex justify-between text-[13px] font-mono">
                <span className="text-slate-300">Weekly ROI:</span>
                <span className="font-extrabold text-[#E9B737]">${dailyRoi.toFixed(2)} / week</span>
              </div>
              <div className="flex justify-between text-[13px] border-t border-[#232742] pt-2 font-mono">
                <span className="text-slate-300">Total Return ({selectedPlan.repeat_time} weeks):</span>
                <span className="font-extrabold text-white">${(dailyRoi * selectedPlan.repeat_time).toFixed(2)}</span>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-1">
            <button type="button" onClick={onClose} className="hm-btn hm-btn-secondary text-[13px] cursor-pointer font-mono">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="py-2.5 px-5 rounded-md bg-[#15182B] hover:bg-[#0E101D] text-white text-[13px] font-bold shadow-xs cursor-pointer flex items-center gap-2 transition-all font-mono uppercase tracking-wider">
              {loading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /><span>Subscribing…</span></>
              ) : (
                <span>Confirm Investment</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
