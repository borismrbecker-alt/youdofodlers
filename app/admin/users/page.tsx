"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import {
  Users,
  Search,
  PlusCircle,
  MinusCircle,
  CheckCircle2,
  AlertCircle,
  X,
  ShieldOff,
  ShieldCheck,
  FileText,
  Printer,
  Mail,
  Send,
  Eye,
  Sparkles,
  User,
  QrCode,
  Phone,
  Calendar,
  Hash,
  ExternalLink,
  ShieldAlert,
  Award,
  Copy,
  Check,
  DollarSign,
  Zap,
  Share2,
  RefreshCw,
  KeyRound,
  EyeOff,
  Link2,
  Lock,
  Trash2,
  Snowflake,
  UserPlus,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<any | null>(null);

  // Bio Data & Profile Inspector states
  const [bioUser, setBioUser] = useState<any | null>(null);
  const [loadingBio, setLoadingBio] = useState(false);
  const [bioDetails, setBioDetails] = useState<any | null>(null);
  const [bioTab, setBioTab] = useState<"bio" | "finance" | "payout" | "referral" | "kyc">("bio");
  const [copiedAddress, setCopiedAddress] = useState(false);

  // Balance modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [targetWallet, setTargetWallet] = useState<"deposit_wallet" | "interest_wallet">("deposit_wallet");
  const [action, setAction] = useState<"add" | "subtract">("add");
  const [amount, setAmount] = useState("");
  const [remark, setRemark] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Financial Statement Modal states
  const [statementUser, setStatementUser] = useState<any | null>(null);
  const [userTransactions, setUserTransactions] = useState<any[]>([]);
  const [loadingStatement, setLoadingStatement] = useState(false);

  // Direct User Email Modal states
  const [emailUser, setEmailUser] = useState<any | null>(null);
  const [emailSubject, setEmailSubject] = useState("");
  const [emailMessage, setEmailMessage] = useState("");
  const [emailCtaText, setEmailCtaText] = useState("");
  const [emailCtaUrl, setEmailCtaUrl] = useState("https://youhodler.com/dashboard");
  const [emailSendInApp, setEmailSendInApp] = useState(true);
  const [emailSubmitting, setEmailSubmitting] = useState(false);
  const [emailMsg, setEmailMsg] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [emailTab, setEmailTab] = useState<"compose" | "preview">("compose");

  // User Password Management states
  const [passwordUser, setPasswordUser] = useState<any | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [adminPasswordNote, setAdminPasswordNote] = useState("");
  const [sendPasswordEmail, setSendPasswordEmail] = useState(true);
  const [sendPasswordInApp, setSendPasswordInApp] = useState(true);
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [passwordTab, setPasswordTab] = useState<"direct" | "recovery_link">("direct");
  const [generatedResetLink, setGeneratedResetLink] = useState<string | null>(null);
  const [loadingResetLink, setLoadingResetLink] = useState(false);
  const [copiedPassword, setCopiedPassword] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // User approval states
  const [userFilterTab, setUserFilterTab] = useState<"all" | "pending" | "active" | "banned">("all");
  const [approvingUserId, setApprovingUserId] = useState<string | null>(null);
  const [userActionFeedback, setUserActionFeedback] = useState<string | null>(null);
  const [usersLoadError, setUsersLoadError] = useState<string | null>(null);

  // Freeze & Delete user action states
  const [deleteUser, setDeleteUser] = useState<any | null>(null);
  const [deletingUser, setDeletingUser] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Create New User modal states
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createFullName, setCreateFullName] = useState("");
  const [createEmail, setCreateEmail] = useState("");
  const [createUsername, setCreateUsername] = useState("");
  const [createPhone, setCreatePhone] = useState("");
  const [createPassword, setCreatePassword] = useState("");
  const [createShowPassword, setCreateShowPassword] = useState(true);
  const [createRole, setCreateRole] = useState<"user" | "admin">("user");
  const [createStatus, setCreateStatus] = useState<"active" | "pending_approval">("active");
  const [createInitialBalance, setCreateInitialBalance] = useState("");
  const [createSendWelcomeEmail, setCreateSendWelcomeEmail] = useState(true);
  const [creatingUser, setCreatingUser] = useState(false);
  const [createMsg, setCreateMsg] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [copiedCreatePassword, setCopiedCreatePassword] = useState(false);

  const handleOpenCreateModal = () => {
    setCreateFullName("");
    setCreateEmail("");
    setCreateUsername("");
    setCreatePhone("");
    setCreatePassword(generateSecurePassword());
    setCreateShowPassword(true);
    setCreateRole("user");
    setCreateStatus("active");
    setCreateInitialBalance("");
    setCreateSendWelcomeEmail(true);
    setCreateMsg(null);
    setCopiedCreatePassword(false);
    setCreateModalOpen(true);
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createEmail.trim()) {
      setCreateMsg({ text: "Email address is required.", type: "error" });
      return;
    }
    if (createPassword.length < 6) {
      setCreateMsg({ text: "Password must be at least 6 characters.", type: "error" });
      return;
    }

    setCreatingUser(true);
    setCreateMsg(null);
    try {
      const res = await fetch("/api/admin/users/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: createFullName.trim(),
          email: createEmail.trim(),
          username: createUsername.trim(),
          phone: createPhone.trim(),
          password: createPassword,
          role: createRole,
          status: createStatus,
          initialDepositBalance: Number(createInitialBalance || 0),
          sendWelcomeEmail: createSendWelcomeEmail,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to create user account.");
      }

      setUserActionFeedback(data.message || `User ${createEmail} created successfully!`);
      if (data.user) {
        setUsers((prev) => [data.user, ...prev.filter((u) => u.id !== data.user.id)]);
      }
      await fetchUsers();
      setCreateModalOpen(false);
      setTimeout(() => setUserActionFeedback(null), 5000);
    } catch (err: any) {
      setCreateMsg({ text: err.message || "Failed to create user.", type: "error" });
    } finally {
      setCreatingUser(false);
    }
  };

  const handleApproveUser = async (userId: string) => {
    setApprovingUserId(userId);
    try {
      const res = await fetch("/api/admin/users/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId: userId, action: "approve" }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to approve user.");
      }
      setUserActionFeedback(data.message || "User approved and activation email dispatched!");
      fetchUsers();
      setTimeout(() => setUserActionFeedback(null), 4000);
    } catch (e: any) {
      alert(e.message || "Failed to approve user.");
    } finally {
      setApprovingUserId(null);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenBioModal = async (user: any) => {
    setBioUser(user);
    setLoadingBio(true);
    setBioTab("bio");
    setBioDetails(null);

    try {
      const supabase = createClient();
      const [kycRes, referrerRes, refCountRes, depositsRes, withdrawRes, investRes] = await Promise.all([
        supabase.from("kyc_requests").select("*").eq("user_id", user.id).maybeSingle(),
        user.referred_by
          ? supabase.from("profiles").select("id, full_name, username, email").eq("id", user.referred_by).maybeSingle()
          : Promise.resolve({ data: null }),
        supabase.from("profiles").select("id", { count: "exact", head: true }).eq("referred_by", user.id),
        supabase.from("deposits").select("amount").eq("user_id", user.id).eq("status", "approved"),
        supabase.from("withdrawals").select("amount").eq("user_id", user.id).eq("status", "approved"),
        supabase.from("user_investments").select("invest_amount, status, payout_per_period, total_profit_earned").eq("user_id", user.id),
      ]);

      const depositsTotal = (depositsRes.data || []).reduce((acc: number, d: any) => acc + Number(d.amount || 0), 0);
      const withdrawalsTotal = (withdrawRes.data || []).reduce((acc: number, w: any) => acc + Number(w.amount || 0), 0);
      const activeInvestments = (investRes.data || []).filter((i: any) => i.status === "active");
      const activeInvestmentsTotal = activeInvestments.reduce((acc: number, i: any) => acc + Number(i.invest_amount || 0), 0);
      const totalProfitEarned = (investRes.data || []).reduce((acc: number, i: any) => acc + Number(i.total_profit_earned || 0), 0);

      setBioDetails({
        kyc: kycRes.data,
        referrer: referrerRes.data,
        referralsCount: refCountRes.count || 0,
        depositsTotal,
        depositsCount: depositsRes.data?.length || 0,
        withdrawalsTotal,
        withdrawalsCount: withdrawRes.data?.length || 0,
        investmentsTotal: activeInvestmentsTotal,
        investmentsCount: activeInvestments.length,
        totalProfitEarned,
      });
    } catch (err) {
      console.error("Error loading user bio details:", err);
    } finally {
      setLoadingBio(false);
    }
  };

  const fetchUsers = async () => {
    setUsersLoadError(null);
    try {
      const res = await fetch("/api/admin/users/list", { cache: "no-store" });
      const json = await res.json();
      if (res.ok && json.success && Array.isArray(json.users)) {
        setUsers(json.users);
        return;
      }
      setUsersLoadError(json.error || `Failed to load users (HTTP ${res.status})`);
    } catch (err: any) {
      setUsersLoadError(err?.message || "Failed to reach /api/admin/users/list");
    }

    const supabase = createClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (data && data.length > 0) {
      setUsers(data);
      setUsersLoadError(null);
    } else if (error) {
      setUsersLoadError((prev) => prev || error.message);
    }
  };

  const handleOpenBalanceModal = (user: any) => {
    setSelectedUser(user);
    setAmount("");
    setRemark("");
    setMsg(null);
    setIsModalOpen(true);
  };

  const handleOpenEmailModal = (user: any) => {
    setEmailUser(user);
    setEmailSubject(`YouHodler: Regarding Your Account (${user.email})`);
    setEmailMessage(
      `Hello ${user.full_name || user.username || "Investor"},\n\nWe are contacting you regarding your account on YouHodler.\n\nPlease let us know if you have any questions or require assistance with your portfolio.\n\nWarm regards,\nYouHodler Investor Relations`
    );
    setEmailCtaText("ACCESS MY PORTFOLIO");
    setEmailCtaUrl("https://youhodler.top/dashboard");
    setEmailSendInApp(true);
    setEmailMsg(null);
    setEmailTab("compose");
  };

  const handleApplyEmailPreset = (presetType: "general" | "deposit" | "kyc" | "vip") => {
    const name = emailUser?.full_name || emailUser?.username || "Investor";
    if (presetType === "general") {
      setEmailSubject("YouHodler: Important Account Update");
      setEmailMessage(
        `Hello ${name},\n\nWe wanted to share an important update regarding your investment account.\n\nIf you have any questions or need account support, our VIP desk is available 24/7.\n\nBest regards,\nYouHodler Management`
      );
      setEmailCtaText("VIEW DASHBOARD");
      setEmailCtaUrl("https://youhodler.top/dashboard");
    } else if (presetType === "deposit") {
      setEmailSubject("YouHodler: Funding & Deposit Assistance");
      setEmailMessage(
        `Hello ${name},\n\nWe noticed you are exploring funding options for your YouHodler portfolio.\n\nOur institutional gateways support crypto deposits with fast confirmation. If you need any manual payment assistance or custom routing, please reply to this email.\n\nSincerely,\nTreasury & Payments Desk`
      );
      setEmailCtaText("DEPOSIT FUNDS NOW");
      setEmailCtaUrl("https://youhodler.com/dashboard/deposit");
    } else if (presetType === "kyc") {
      setEmailSubject("YouHodler: Identity Verification (KYC) Notice");
      setEmailMessage(
        `Hello ${name},\n\nTo ensure regulatory compliance and secure high-volume withdrawals on your account, please complete your identity verification.\n\nYou can submit your valid passport or national ID directly in your investor portal.\n\nThank you,\nCompliance Team`
      );
      setEmailCtaText("COMPLETE KYC VERIFICATION");
      setEmailCtaUrl("https://youhodler.com/dashboard/kyc");
    } else if (presetType === "vip") {
      setEmailSubject("YouHodler: Invitation to Private Staking Tier");
      setEmailMessage(
        `Hello ${name},\n\nCongratulations! Based on your account standing, you are eligible for our high-yield Private Tier investment allocations.\n\nEnjoy preferential settlement intervals and priority capital routing.\n\nCordially,\nVIP Asset Management`
      );
      setEmailCtaText("EXPLORE INVESTMENT TIERS");
      setEmailCtaUrl("https://youhodler.com/dashboard/investments");
    }
  };

  const handleSendUserEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailUser?.email || !emailSubject.trim() || !emailMessage.trim()) {
      setEmailMsg({ text: "Please enter both a subject line and email body.", type: "error" });
      return;
    }

    setEmailSubmitting(true);
    setEmailMsg(null);

    try {
      const res = await fetch("/api/admin/email/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetAudience: "single_user",
          singleEmail: emailUser.email.trim(),
          subject: emailSubject.trim(),
          message: emailMessage.trim(),
          ctaText: emailCtaText.trim() || undefined,
          ctaUrl: emailCtaText.trim() ? emailCtaUrl.trim() : undefined,
          sendInAppNotification: emailSendInApp,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to dispatch email");
      }

      setEmailMsg({
        text: `Email successfully delivered to ${emailUser.email}!`,
        type: "success",
      });

      setTimeout(() => {
        setEmailUser(null);
      }, 1500);
    } catch (err: any) {
      setEmailMsg({ text: err.message || "Failed to dispatch email.", type: "error" });
    } finally {
      setEmailSubmitting(false);
    }
  };

  const generateSecurePassword = () => {
    const uppers = "ABCDEFGHJKMNPQRSTUVWXYZ";
    const lowers = "abcdefghjkmnpqrstuvwxyz";
    const numbers = "23456789";
    const symbols = "!@#$%&*";
    const chars = uppers + lowers + numbers + symbols;

    let pass = "";
    pass += uppers[Math.floor(Math.random() * uppers.length)];
    pass += lowers[Math.floor(Math.random() * lowers.length)];
    pass += numbers[Math.floor(Math.random() * numbers.length)];
    pass += symbols[Math.floor(Math.random() * symbols.length)];

    for (let i = 4; i < 12; i++) {
      pass += chars[Math.floor(Math.random() * chars.length)];
    }

    return pass.split("").sort(() => 0.5 - Math.random()).join("");
  };

  const handleOpenPasswordModal = (user: any) => {
    setPasswordUser(user);
    const initialPass = generateSecurePassword();
    setNewPassword(initialPass);
    setConfirmPassword(initialPass);
    setShowPassword(true);
    setAdminPasswordNote("Your account password has been updated by administration per your support request.");
    setSendPasswordEmail(true);
    setSendPasswordInApp(true);
    setPasswordMsg(null);
    setPasswordTab("direct");
    setGeneratedResetLink(null);
    setCopiedPassword(false);
    setCopiedLink(false);
  };

  const handleSetUserPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordUser) return;
    if (newPassword.length < 6) {
      setPasswordMsg({ text: "Password must be at least 6 characters in length.", type: "error" });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ text: "Password confirmation does not match.", type: "error" });
      return;
    }

    setPasswordSubmitting(true);
    setPasswordMsg(null);

    try {
      const res = await fetch("/api/admin/users/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: passwordUser.id,
          action: "set_password",
          newPassword,
          sendEmailNotification: sendPasswordEmail,
          sendInAppNotification: sendPasswordInApp,
          adminNote: adminPasswordNote,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to update user password.");
      }

      setPasswordMsg({
        text: `Password successfully updated! ${data.emailDispatched ? "Notification email sent to user." : ""}`,
        type: "success",
      });
    } catch (err: any) {
      setPasswordMsg({ text: err.message || "Failed to change user password.", type: "error" });
    } finally {
      setPasswordSubmitting(false);
    }
  };

  const handleGenerateRecoveryLink = async () => {
    if (!passwordUser) return;
    setLoadingResetLink(true);
    setPasswordMsg(null);

    try {
      const res = await fetch("/api/admin/users/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: passwordUser.id,
          action: "generate_reset_link",
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to generate password recovery link.");
      }

      setGeneratedResetLink(data.resetUrl);
      setPasswordMsg({
        text: "Recovery link generated! You can copy and share it directly with the user.",
        type: "success",
      });
    } catch (err: any) {
      setPasswordMsg({ text: err.message || "Failed to generate link.", type: "error" });
    } finally {
      setLoadingResetLink(false);
    }
  };

  const handleToggleFreezeUser = async (user: any) => {
    setActionLoadingId(user.id);
    setUserActionFeedback(null);
    try {
      const isCurrentlyFrozen = user.status === "banned" || user.status === "frozen";
      const res = await fetch("/api/admin/users/freeze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetUserId: user.id,
          action: isCurrentlyFrozen ? "unfreeze" : "freeze",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to update account freeze status.");
      }
      setUserActionFeedback(data.message || (isCurrentlyFrozen ? "Account unfrozen successfully!" : "Account frozen successfully!"));
      await fetchUsers();
      setTimeout(() => setUserActionFeedback(null), 4000);
    } catch (err: any) {
      alert(err.message || "Failed to toggle account freeze status");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleOpenDeleteModal = (user: any) => {
    setDeleteUser(user);
    setDeleteError(null);
  };

  const handleConfirmDeleteUser = async () => {
    if (!deleteUser) return;
    setDeletingUser(true);
    setDeleteError(null);
    try {
      const res = await fetch("/api/admin/users/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId: deleteUser.id }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to delete investor account.");
      }
      setUserActionFeedback(data.message || "Investor account permanently deleted.");
      setDeleteUser(null);
      await fetchUsers();
      setTimeout(() => setUserActionFeedback(null), 5000);
    } catch (err: any) {
      setDeleteError(err.message || "Failed to delete user account.");
    } finally {
      setDeletingUser(false);
    }
  };

  const handleOpenStatement = async (user: any) => {
    setStatementUser(user);
    setLoadingStatement(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("transactions")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    setUserTransactions(data || []);
    setLoadingStatement(false);
  };

  const handleAdjustBalance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !amount || Number(amount) <= 0) return;

    setSubmitting(true);
    setMsg(null);

    const supabase = createClient();
    const { data, error } = await supabase.rpc("admin_adjust_balance_rpc", {
      p_user_id: selectedUser.id,
      p_target_wallet: targetWallet,
      p_action: action,
      p_amount: Number(amount),
      p_remark: remark || `Admin balance adjustment (${action})`,
    });

    if (error) {
      setMsg({ text: error.message, type: "error" });
    } else if (data && !data.success) {
      setMsg({ text: data.message, type: "error" });
    } else {
      setMsg({ text: "User balance updated successfully!", type: "success" });
      setTimeout(() => {
        setIsModalOpen(false);
        fetchUsers();
      }, 1200);
    }

    setSubmitting(false);
  };

  const isUserFrozen = (u: any) => u.status === "banned" || u.status === "frozen";
  const isUserPending = (u: any) =>
    u.status === "pending_approval" || u.status === "pending" || u.status === "rejected";

  const pendingCount = users.filter((u) => isUserPending(u)).length;
  const bannedCount = users.filter((u) => isUserFrozen(u)).length;
  const activeCount = users.filter((u) => !isUserFrozen(u) && !isUserPending(u)).length;

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      (u.email || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.full_name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.username || "").toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (userFilterTab === "pending") return isUserPending(u);
    if (userFilterTab === "active") return !isUserFrozen(u) && !isUserPending(u);
    if (userFilterTab === "banned") return isUserFrozen(u);
    return true;
  });

  return (
    <div className="space-y-6">
      {userActionFeedback && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{userActionFeedback}</span>
        </div>
      )}

      {usersLoadError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>Unable to load users: {usersLoadError}</span>
          </div>
          <button
            type="button"
            onClick={fetchUsers}
            className="px-3 py-1 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold text-[11px] cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-extrabold text-slate-900">User Management</h1>
              {pendingCount > 0 && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 animate-pulse">
                  {pendingCount} Awaiting Activation
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Create new accounts, review pending registrations, manage investor balances, inspect statements, and dispatch credentials.
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap flex-shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>+ Create New User</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 flex-wrap">
          {/* Filter Pills */}
          <div className="flex items-center flex-wrap gap-1 bg-slate-100 p-1 rounded-xl text-xs">
            {[
              { id: "all", label: `All (${users.length})` },
              { id: "pending", label: `Pending (${pendingCount})` },
              { id: "active", label: `Active (${activeCount})` },
              { id: "banned", label: `Frozen (${bannedCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setUserFilterTab(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                  userFilterTab === tab.id
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search user, email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="minimal-card p-6 border-slate-200">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px] tracking-wider">
                <th className="pb-3">User Details</th>
                <th className="pb-3">Role</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Deposit Wallet</th>
                <th className="pb-3">Interest Wallet</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 text-xs font-medium">
                    No users matching search query found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3">
                      <div
                        onClick={() => handleOpenBioModal(user)}
                        className="font-extrabold text-slate-900 hover:text-indigo-600 transition-colors cursor-pointer"
                        title="Click to inspect full bio data & profile"
                      >
                        {user.full_name || user.username || "User"}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono">{user.email}</div>
                    </td>
                    <td className="py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          user.role === "admin"
                            ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                            : "bg-slate-100 text-slate-600 border border-slate-200"
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          isUserFrozen(user)
                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                            : isUserPending(user)
                            ? "bg-amber-50 text-amber-800 border border-amber-300 font-bold animate-pulse"
                            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        }`}
                      >
                        {isUserFrozen(user)
                          ? "FROZEN"
                          : isUserPending(user)
                          ? "AWAITING APPROVAL"
                          : "ACTIVE"}
                      </span>
                    </td>
                    <td className="py-3 font-mono font-bold text-slate-900">
                      ${Number(user.deposit_wallet || 0).toFixed(2)}
                    </td>
                    <td className="py-3 font-mono font-bold text-indigo-600">
                      ${Number(user.interest_wallet || 0).toFixed(2)}
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex flex-wrap items-center justify-end gap-1.5 min-w-[360px]">
                        {/* Approve User Button if pending */}
                        {isUserPending(user) && (
                          <button
                            type="button"
                            disabled={approvingUserId === user.id}
                            onClick={() => handleApproveUser(user.id)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 shadow-sm disabled:opacity-50"
                            title="Approve and activate this investor account"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{approvingUserId === user.id ? "Activating…" : "Approve User"}</span>
                          </button>
                        )}

                        {/* Full Bio Data Button */}
                        <button
                          type="button"
                          onClick={() => handleOpenBioModal(user)}
                          className="px-2 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 shadow-xs"
                          title="View all bio data, personal details, KYC and portfolio"
                        >
                          <User className="w-3 h-3" />
                          <span>Bio Data</span>
                        </button>

                        {/* Direct Email Button */}
                        <button
                          type="button"
                          onClick={() => handleOpenEmailModal(user)}
                          className="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 shadow-xs"
                          title={`Send branded email to ${user.email}`}
                        >
                          <Mail className="w-3 h-3" />
                          <span>Email</span>
                        </button>

                        {/* Change Password Button */}
                        <button
                          type="button"
                          onClick={() => handleOpenPasswordModal(user)}
                          className="px-2 py-1 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 shadow-xs"
                          title={`Change password or generate recovery link for ${user.email}`}
                        >
                          <KeyRound className="w-3 h-3 text-amber-600" />
                          <span>Password</span>
                        </button>

                        {/* Statement Button */}
                        <button
                          type="button"
                          onClick={() => handleOpenStatement(user)}
                          className="px-2 py-1 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap"
                          title="View Financial Audit Statement"
                        >
                          Statement
                        </button>

                        {/* Freeze / Unfreeze Toggle Button */}
                        <button
                          type="button"
                          disabled={actionLoadingId === user.id}
                          onClick={() => handleToggleFreezeUser(user)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 shadow-xs ${
                            isUserFrozen(user)
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                              : "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                          } disabled:opacity-50`}
                          title={isUserFrozen(user) ? "Unfreeze investor account" : "Freeze investor account"}
                        >
                          {actionLoadingId === user.id ? (
                            <RefreshCw className="w-3 h-3 animate-spin" />
                          ) : (
                            <Snowflake className="w-3 h-3" />
                          )}
                          <span>{isUserFrozen(user) ? "Unfreeze" : "Freeze"}</span>
                        </button>

                        {/* Login as User */}
                        <button
                          type="button"
                          onClick={() => {
                            sessionStorage.setItem("impersonate_user_id", user.id);
                            sessionStorage.setItem("impersonate_user_email", user.email || "");
                            window.location.href = "/dashboard";
                          }}
                          className="px-2 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap"
                          title="Impersonate & view dashboard as this user"
                        >
                          Login as User
                        </button>

                        {/* Adjust Balance */}
                        <button
                          type="button"
                          onClick={() => handleOpenBalanceModal(user)}
                          className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 text-[11px] font-bold transition-all cursor-pointer shadow-xs whitespace-nowrap"
                        >
                          Adjust
                        </button>

                        {/* Permanent Delete User Account Button */}
                        <button
                          type="button"
                          disabled={actionLoadingId === user.id}
                          onClick={() => handleOpenDeleteModal(user)}
                          className="px-2.5 py-1 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 shadow-xs"
                          title={`Permanently delete investor account ${user.email}`}
                        >
                          <Trash2 className="w-3 h-3 text-red-600" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bio Data & Profile Inspector Modal */}
      {bioUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 w-full max-w-2xl space-y-4 shadow-2xl relative text-slate-800 max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-shrink-0">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-black text-sm uppercase shadow-sm">
                  {(bioUser.full_name || bioUser.username || bioUser.email || "U").charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-extrabold text-slate-900">
                      {bioUser.full_name || bioUser.username || "Investor Profile"}
                    </h3>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                      bioUser.role === "admin"
                        ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                        : "bg-slate-100 text-slate-600 border border-slate-200"
                    }`}>
                      {bioUser.role}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                      bioUser.is_banned
                        ? "bg-rose-50 text-rose-700 border border-rose-200"
                        : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    }`}>
                      {bioUser.is_banned ? "FROZEN" : "ACTIVE"}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-mono">{bioUser.email}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setBioUser(null)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold overflow-x-auto flex-shrink-0">
              <button
                type="button"
                onClick={() => setBioTab("bio")}
                className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                  bioTab === "bio" ? "bg-white text-indigo-600 shadow-xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                👤 Bio & Contact
              </button>
              <button
                type="button"
                onClick={() => setBioTab("finance")}
                className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                  bioTab === "finance" ? "bg-white text-indigo-600 shadow-xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                💰 Financial Portfolio
              </button>
              <button
                type="button"
                onClick={() => setBioTab("payout")}
                className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                  bioTab === "payout" ? "bg-white text-indigo-600 shadow-xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                💳 Payout & Crypto
              </button>
              <button
                type="button"
                onClick={() => setBioTab("referral")}
                className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                  bioTab === "referral" ? "bg-white text-indigo-600 shadow-xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                🤝 Referrals
              </button>
              <button
                type="button"
                onClick={() => setBioTab("kyc")}
                className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                  bioTab === "kyc" ? "bg-white text-indigo-600 shadow-xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                🛡️ KYC Identity
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto flex-1 pr-1 space-y-4">
              {loadingBio ? (
                <div className="py-16 text-center text-slate-400 text-xs">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-600" />
                  Loading investor bio details and intelligence...
                </div>
              ) : (
                <>
                  {/* TAB 1: Bio & Contact */}
                  {bioTab === "bio" && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                          <span className="text-[10px] font-bold text-slate-400 uppercase block mb-0.5">Full Legal Name</span>
                          <span className="font-extrabold text-slate-900 text-sm">{bioUser.full_name || "(Not provided)"}</span>
                        </div>
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                          <span className="text-[10px] font-bold text-slate-400 uppercase block mb-0.5">Username</span>
                          <span className="font-bold text-slate-900 font-mono">@{bioUser.username || "(Not set)"}</span>
                        </div>
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                          <span className="text-[10px] font-bold text-slate-400 uppercase block mb-0.5">Primary Email</span>
                          <span className="font-bold text-slate-900 font-mono">{bioUser.email}</span>
                        </div>
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                          <span className="text-[10px] font-bold text-slate-400 uppercase block mb-0.5">Phone Number</span>
                          <span className="font-bold text-slate-900 font-mono">{bioUser.phone || "(Not provided)"}</span>
                        </div>
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl sm:col-span-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase block mb-0.5">Account User ID (UUID)</span>
                          <span className="font-mono text-slate-700 text-[11px] select-all">{bioUser.id}</span>
                        </div>
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                          <span className="text-[10px] font-bold text-slate-400 uppercase block mb-0.5">Registration Timestamp</span>
                          <span className="text-slate-700 font-mono text-[11px]">
                            {bioUser.created_at ? new Date(bioUser.created_at).toLocaleString() : "-"}
                          </span>
                        </div>
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                          <span className="text-[10px] font-bold text-slate-400 uppercase block mb-0.5">Last Record Update</span>
                          <span className="text-slate-700 font-mono text-[11px]">
                            {bioUser.updated_at ? new Date(bioUser.updated_at).toLocaleString() : "-"}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 2: Financial Portfolio */}
                  {bioTab === "finance" && (
                    <div className="space-y-4 text-xs">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                          <span className="text-[10px] font-bold text-slate-400 uppercase block">Deposit Wallet</span>
                          <span className="text-lg font-black text-slate-900 font-mono">
                            ${Number(bioUser.deposit_wallet || 0).toFixed(2)}
                          </span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">Available for investment</span>
                        </div>
                        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                          <span className="text-[10px] font-bold text-slate-400 uppercase block">Interest Wallet</span>
                          <span className="text-lg font-black text-indigo-600 font-mono">
                            ${Number(bioUser.interest_wallet || 0).toFixed(2)}
                          </span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">Withdrawable profit</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="p-3 border border-slate-200 rounded-xl bg-white">
                          <span className="text-[10px] font-bold text-slate-400 uppercase block">Approved Deposits</span>
                          <span className="text-sm font-black text-emerald-600 font-mono">
                            ${Number(bioDetails?.depositsTotal || 0).toFixed(2)}
                          </span>
                          <span className="text-[10px] text-slate-400 block">({bioDetails?.depositsCount || 0} deposits)</span>
                        </div>
                        <div className="p-3 border border-slate-200 rounded-xl bg-white">
                          <span className="text-[10px] font-bold text-slate-400 uppercase block">Approved Withdrawals</span>
                          <span className="text-sm font-black text-slate-800 font-mono">
                            ${Number(bioDetails?.withdrawalsTotal || 0).toFixed(2)}
                          </span>
                          <span className="text-[10px] text-slate-400 block">({bioDetails?.withdrawalsCount || 0} payouts)</span>
                        </div>
                        <div className="p-3 border border-slate-200 rounded-xl bg-white">
                          <span className="text-[10px] font-bold text-slate-400 uppercase block">Active Staking Capital</span>
                          <span className="text-sm font-black text-indigo-600 font-mono">
                            ${Number(bioDetails?.investmentsTotal || 0).toFixed(2)}
                          </span>
                          <span className="text-[10px] text-slate-400 block">({bioDetails?.investmentsCount || 0} active packages)</span>
                        </div>
                      </div>

                      <div className="p-3 bg-emerald-50/60 border border-emerald-200 rounded-xl flex items-center justify-between">
                        <div>
                          <span className="text-[10px] font-bold text-emerald-800 uppercase block">Lifetime Staking Profits Earned</span>
                          <span className="text-sm font-black text-emerald-700 font-mono">
                            +${Number(bioDetails?.totalProfitEarned || 0).toFixed(2)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const u = bioUser;
                            setBioUser(null);
                            handleOpenStatement(u);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] cursor-pointer"
                        >
                          View Full Statement &rarr;
                        </button>
                      </div>
                    </div>
                  )}

                  {/* TAB 3: Payout & Crypto */}
                  {bioTab === "payout" && (
                    <div className="space-y-4 text-xs">
                      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Preferred Withdrawal Method</span>
                        <div className="text-sm font-extrabold text-slate-900">
                          {bioUser.payout_method || "USDT (TRC-20)"}
                        </div>
                      </div>

                      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-slate-400 uppercase">Payout Destination Wallet Address</span>
                          {bioUser.payout_address && (
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(bioUser.payout_address);
                                setCopiedAddress(true);
                                setTimeout(() => setCopiedAddress(false), 2000);
                              }}
                              className="text-indigo-600 hover:underline text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                            >
                              {copiedAddress ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                              <span>{copiedAddress ? "Copied!" : "Copy"}</span>
                            </button>
                          )}
                        </div>
                        <div className="font-mono text-xs text-slate-800 bg-white p-2.5 rounded-lg border border-slate-200 break-all select-all">
                          {bioUser.payout_address || "(No payout destination address configured yet)"}
                        </div>
                      </div>

                      {bioUser.payout_qr_code_url ? (
                        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase block">Uploaded Payout QR Code</span>
                          <div className="bg-white p-2 rounded-xl border border-slate-200 inline-block shadow-sm">
                            <img
                              src={bioUser.payout_qr_code_url}
                              alt="Payout QR Code"
                              className="w-44 h-44 object-contain rounded-lg"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center text-slate-400 text-xs">
                          No payout QR code uploaded by this user.
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 4: Referrals */}
                  {bioTab === "referral" && (
                    <div className="space-y-4 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                          <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Personal Referral Code</span>
                          <span className="text-base font-extrabold text-indigo-600 font-mono tracking-wider">
                            {bioUser.referral_code || bioUser.username || "-"}
                          </span>
                        </div>
                        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                          <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Total Invited Downline</span>
                          <span className="text-base font-extrabold text-slate-900 font-mono">
                            {bioDetails?.referralsCount || 0} Users
                          </span>
                        </div>
                      </div>

                      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Referred By (Sponsor)</span>
                        {bioDetails?.referrer ? (
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-slate-900 text-sm">
                              {bioDetails.referrer.full_name || bioDetails.referrer.username}
                            </span>
                            <span className="text-slate-500 font-mono text-[11px]">({bioDetails.referrer.email})</span>
                          </div>
                        ) : (
                          <div className="text-slate-500 italic">Direct Organic Registration (No Sponsor)</div>
                        )}
                      </div>

                      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Referral Signup URL</span>
                        <div className="font-mono text-[11px] text-slate-700 bg-white p-2 rounded-lg border border-slate-200 select-all">
                          https://youhodler.com/register?ref={bioUser.username || bioUser.referral_code}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 5: KYC Identity */}
                  {bioTab === "kyc" && (
                    <div className="space-y-4 text-xs">
                      <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase block">KYC Verification Status</span>
                          <span className="font-extrabold text-slate-900 text-sm capitalize">
                            {bioDetails?.kyc?.status || "Unverified / Not Submitted"}
                          </span>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                            bioDetails?.kyc?.status === "approved"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : bioDetails?.kyc?.status === "pending"
                              ? "bg-amber-50 text-amber-700 border border-amber-200"
                              : "bg-slate-100 text-slate-600 border border-slate-200"
                          }`}
                        >
                          {bioDetails?.kyc?.status || "UNVERIFIED"}
                        </span>
                      </div>

                      {bioDetails?.kyc ? (
                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-3">
                            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                              <span className="text-[10px] font-bold text-slate-400 uppercase block">Document Type</span>
                              <span className="font-bold text-slate-900 capitalize">{bioDetails.kyc.document_type || "-"}</span>
                            </div>
                            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                              <span className="text-[10px] font-bold text-slate-400 uppercase block">Document Number</span>
                              <span className="font-bold text-slate-900 font-mono">{bioDetails.kyc.document_number || "-"}</span>
                            </div>
                          </div>

                          {bioDetails.kyc.admin_feedback && (
                            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900">
                              <span className="text-[10px] font-bold uppercase block">Admin Verification Note:</span>
                              <span className="text-xs">{bioDetails.kyc.admin_feedback}</span>
                            </div>
                          )}

                          <div className="space-y-2">
                            <span className="text-[10px] font-bold text-slate-400 uppercase block">Submitted Identity Proofs</span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {bioDetails.kyc.document_front_url && (
                                <div className="border border-slate-200 rounded-xl p-2 bg-white space-y-1">
                                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Document Front</span>
                                  <a href={bioDetails.kyc.document_front_url} target="_blank" rel="noreferrer" className="block">
                                    <img
                                      src={bioDetails.kyc.document_front_url}
                                      alt="Front ID"
                                      className="w-full h-36 object-cover rounded-lg border border-slate-100"
                                    />
                                  </a>
                                </div>
                              )}
                              {bioDetails.kyc.document_back_url && (
                                <div className="border border-slate-200 rounded-xl p-2 bg-white space-y-1">
                                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Document Back</span>
                                  <a href={bioDetails.kyc.document_back_url} target="_blank" rel="noreferrer" className="block">
                                    <img
                                      src={bioDetails.kyc.document_back_url}
                                      alt="Back ID"
                                      className="w-full h-36 object-cover rounded-lg border border-slate-100"
                                    />
                                  </a>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="p-6 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center text-slate-400 text-xs">
                          This investor has not submitted KYC identification documents yet.
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Modal Footer Quick Actions */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 flex-shrink-0">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const u = bioUser;
                    setBioUser(null);
                    handleOpenEmailModal(u);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 font-bold text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Send Email</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const u = bioUser;
                    setBioUser(null);
                    handleOpenPasswordModal(u);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 font-bold text-xs flex items-center gap-1 cursor-pointer"
                  title="Change password or generate reset link"
                >
                  <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                  <span>Reset Password</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const u = bioUser;
                    setBioUser(null);
                    handleOpenBalanceModal(u);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 font-bold text-xs flex items-center gap-1 cursor-pointer"
                >
                  <span>Adjust Balance</span>
                </button>
                <button
                  type="button"
                  disabled={actionLoadingId === bioUser.id}
                  onClick={async () => {
                    await handleToggleFreezeUser(bioUser);
                    setBioUser((prev: any) =>
                      prev
                        ? {
                            ...prev,
                            status: isUserFrozen(prev) ? "active" : "banned",
                          }
                        : null
                    );
                  }}
                  className={`px-3 py-1.5 rounded-lg font-bold text-xs cursor-pointer flex items-center gap-1 ${
                    isUserFrozen(bioUser)
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                      : "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                  } disabled:opacity-50`}
                >
                  <Snowflake className="w-3.5 h-3.5" />
                  <span>{isUserFrozen(bioUser) ? "Unfreeze Account" : "Freeze Account"}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setBioUser(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Direct User Email Modal */}
      {emailUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 w-full max-w-2xl space-y-4 shadow-2xl relative text-slate-800 max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-shrink-0">
              <div className="flex items-center space-x-2">
                <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Send Direct Email to Investor
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Delivered from verified sender{" "}
                    <span className="font-mono text-emerald-600 font-bold">
                      support@youhodler.com
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Tabs */}
                <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-xs">
                  <button
                    type="button"
                    onClick={() => setEmailTab("compose")}
                    className={`px-2.5 py-1 font-bold rounded-md transition-all ${
                      emailTab === "compose"
                        ? "bg-white text-indigo-600 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Compose
                  </button>
                  <button
                    type="button"
                    onClick={() => setEmailTab("preview")}
                    className={`px-2.5 py-1 font-bold rounded-md transition-all flex items-center gap-1 ${
                      emailTab === "preview"
                        ? "bg-white text-indigo-600 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Eye className="w-3 h-3" />
                    Preview
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setEmailUser(null)}
                  className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Recipient Details Bar */}
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex flex-wrap justify-between items-center text-xs gap-2 flex-shrink-0">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  Recipient
                </span>
                <span className="font-extrabold text-slate-900 mr-2">
                  {emailUser.full_name || emailUser.username || "Investor"}
                </span>
                <span className="font-mono text-slate-500 text-[11px]">({emailUser.email})</span>
              </div>
              <div className="flex items-center gap-3 font-mono text-[11px]">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase block">Deposit:</span>
                  <span className="font-bold text-slate-800">
                    ${Number(emailUser.deposit_wallet || 0).toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase block">Interest:</span>
                  <span className="font-bold text-indigo-600">
                    ${Number(emailUser.interest_wallet || 0).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Status Feedback */}
            {emailMsg && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center space-x-2 font-semibold flex-shrink-0 ${
                  emailMsg.type === "success"
                    ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
                    : "bg-rose-50 border border-rose-200 text-rose-700"
                }`}
              >
                {emailMsg.type === "success" ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                )}
                <span>{emailMsg.text}</span>
              </div>
            )}

            {/* Content Area */}
            <div className="overflow-y-auto flex-1 pr-1">
              {emailTab === "compose" ? (
                <form onSubmit={handleSendUserEmail} className="space-y-4">
                  {/* Quick Preset Buttons */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-500" />
                      Quick Message Presets
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleApplyEmailPreset("general")}
                        className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[10px] font-bold text-slate-700 cursor-pointer"
                      >
                        Account Update
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyEmailPreset("deposit")}
                        className="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[10px] font-bold text-emerald-700 border border-emerald-200 cursor-pointer"
                      >
                        Deposit Assistance
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyEmailPreset("kyc")}
                        className="px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-[10px] font-bold text-amber-700 border border-amber-200 cursor-pointer"
                      >
                        KYC Notice
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyEmailPreset("vip")}
                        className="px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-[10px] font-bold text-indigo-700 border border-indigo-200 cursor-pointer"
                      >
                        VIP Invitation
                      </button>
                    </div>
                  </div>

                  {/* Subject Line */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Subject Line
                    </label>
                    <input
                      type="text"
                      required
                      value={emailSubject}
                      onChange={(e) => setEmailSubject(e.target.value)}
                      placeholder="e.g. YouHodler: Important Account Update"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 font-medium"
                    />
                  </div>

                  {/* Action Button (Optional) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 border border-slate-100 rounded-xl">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Call-To-Action Button Label (Optional)
                      </label>
                      <input
                        type="text"
                        value={emailCtaText}
                        onChange={(e) => setEmailCtaText(e.target.value)}
                        placeholder="e.g. VIEW DASHBOARD"
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Button Destination Link
                      </label>
                      <input
                        type="url"
                        value={emailCtaUrl}
                        onChange={(e) => setEmailCtaUrl(e.target.value)}
                        placeholder="https://youhodler.com/dashboard"
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 font-mono text-[11px]"
                      />
                    </div>
                  </div>

                  {/* Message Body */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Email Body Content
                    </label>
                    <textarea
                      rows={6}
                      required
                      value={emailMessage}
                      onChange={(e) => setEmailMessage(e.target.value)}
                      placeholder="Type your message to this investor here..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 leading-relaxed font-sans"
                    />
                  </div>

                  {/* Also create in-app notification */}
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={emailSendInApp}
                      onChange={(e) => setEmailSendInApp(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                    />
                    <span className="text-xs font-semibold text-slate-700">
                      Also place a notification record in this investor's dashboard inbox
                    </span>
                  </label>

                  {/* Buttons */}
                  <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setEmailUser(null)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={emailSubmitting}
                      className="px-5 py-2.5 rounded-xl text-xs font-extrabold text-white bg-emerald-600 hover:bg-emerald-500 shadow-md shadow-emerald-600/20 flex items-center space-x-1.5 cursor-pointer disabled:opacity-50 transition-all"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{emailSubmitting ? "Delivering Email..." : "Send Email Now"}</span>
                    </button>
                  </div>
                </form>
              ) : (
                /* Live Preview Mode */
                <div className="space-y-4">
                  <div className="rounded-xl overflow-hidden border border-[#232742] bg-[#0E101D] shadow-xl p-5 text-slate-100 font-sans">
                    <div className="border-b border-[#232742] pb-3 mb-4">
                      <div className="text-lg font-black tracking-tight text-white">
                        YOUHODLER <span className="text-[#E9B737]">PORTAL</span>
                      </div>
                      <div className="text-[8px] font-mono tracking-widest text-[#E9B737] uppercase">
                        INSTITUTIONAL DIGITAL ASSET INFRASTRUCTURE
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-base font-bold text-white tracking-tight">
                        {emailSubject || "Account Notice"}
                      </h4>
                      {!(
                        emailMessage.trim().toLowerCase().startsWith("hello") ||
                        emailMessage.trim().toLowerCase().startsWith("dear") ||
                        emailMessage.trim().toLowerCase().startsWith("hi ") ||
                        emailMessage.trim().toLowerCase().startsWith("good") ||
                        emailMessage.trim().toLowerCase().startsWith("greetings")
                      ) && (
                        <p className="text-xs text-slate-300">
                          Hello {emailUser.full_name || emailUser.username || "Investor"},
                        </p>
                      )}
                      <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap font-sans">
                        {emailMessage || "Your message body content will appear here..."}
                      </div>

                      {emailCtaText && (
                        <div className="text-center py-3">
                          <span className="inline-block bg-[#E9B737] text-[#0E101D] font-extrabold text-xs px-5 py-2 rounded-lg shadow-md uppercase tracking-wider">
                            {emailCtaText} &rarr;
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="border-t border-[#232742] pt-3 mt-4 text-[9px] text-slate-500 leading-relaxed">
                      This official communication was transmitted by YouHodler to{" "}
                      <span className="font-mono text-slate-400">{emailUser.email}</span>.
                    </div>
                  </div>

                  <div className="text-right">
                    <button
                      type="button"
                      onClick={() => setEmailTab("compose")}
                      className="text-xs text-indigo-600 hover:underline font-bold"
                    >
                      &larr; Return to Compose
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Change User Password Modal */}
      {passwordUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 w-full max-w-xl space-y-4 shadow-2xl relative text-slate-800 max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-shrink-0">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 rounded-xl bg-amber-50 border border-amber-100 text-amber-600">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Change User Password
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Set a new master password or generate a one-time recovery authorization link
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Tabs */}
                <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-xs">
                  <button
                    type="button"
                    onClick={() => setPasswordTab("direct")}
                    className={`px-2.5 py-1 font-bold rounded-md transition-all flex items-center gap-1 ${
                      passwordTab === "direct"
                        ? "bg-white text-amber-700 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Lock className="w-3 h-3" />
                    <span>Set Password</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPasswordTab("recovery_link")}
                    className={`px-2.5 py-1 font-bold rounded-md transition-all flex items-center gap-1 ${
                      passwordTab === "recovery_link"
                        ? "bg-white text-amber-700 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Link2 className="w-3 h-3" />
                    <span>Recovery Link</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setPasswordUser(null)}
                  className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Target Investor Badge */}
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex flex-wrap justify-between items-center text-xs gap-2 flex-shrink-0">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  Target Investor Account
                </span>
                <span className="font-extrabold text-slate-900 mr-2">
                  {passwordUser.full_name || passwordUser.username || "Investor"}
                </span>
                <span className="font-mono text-slate-500 text-[11px]">
                  ({passwordUser.email || "No email"})
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-slate-200/70 text-slate-700">
                  {passwordUser.role || "user"}
                </span>
                {passwordUser.is_banned && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-rose-100 text-rose-700">
                    Frozen
                  </span>
                )}
              </div>
            </div>

            {/* Notification message */}
            {passwordMsg && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center space-x-2 font-semibold ${
                  passwordMsg.type === "success"
                    ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
                    : "bg-rose-50 border border-rose-200 text-rose-700"
                }`}
              >
                {passwordMsg.type === "success" ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                )}
                <span>{passwordMsg.text}</span>
              </div>
            )}

            {/* Modal Body */}
            <div className="overflow-y-auto flex-1 pr-1">
              {passwordTab === "direct" ? (
                <form onSubmit={handleSetUserPassword} className="space-y-4">
                  <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200/70 text-xs text-amber-900 flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      This updates the user's password directly in Supabase Authentication without requiring their old password. You can also generate a secure random password with one click.
                    </p>
                  </div>

                  {/* Password Input */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        New Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const p = generateSecurePassword();
                          setNewPassword(p);
                          setConfirmPassword(p);
                          setShowPassword(true);
                        }}
                        className="text-[11px] text-amber-600 hover:text-amber-700 font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Generate Random</span>
                      </button>
                    </div>

                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={6}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter new password (min. 6 characters)"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 pr-20 text-xs text-slate-900 focus:outline-none focus:border-amber-500 font-mono"
                      />
                      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            if (newPassword) {
                              navigator.clipboard.writeText(newPassword);
                              setCopiedPassword(true);
                              setTimeout(() => setCopiedPassword(false), 2000);
                            }
                          }}
                          className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
                          title="Copy Password"
                        >
                          {copiedPassword ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
                          title={showPassword ? "Hide Password" : "Show Password"}
                        >
                          {showPassword ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Confirm Password Input */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Confirm New Password
                    </label>
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat new password"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500 font-mono"
                    />
                  </div>

                  {/* Notification Checkboxes */}
                  <div className="space-y-2 pt-1 border-t border-slate-100">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={sendPasswordEmail}
                        onChange={(e) => setSendPasswordEmail(e.target.checked)}
                        className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 w-4 h-4 cursor-pointer"
                      />
                      <span className="text-xs font-semibold text-slate-700">
                        Dispatch email notification with login instructions to <span className="font-mono text-slate-900 font-bold">{passwordUser.email}</span>
                      </span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={sendPasswordInApp}
                        onChange={(e) => setSendPasswordInApp(e.target.checked)}
                        className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 w-4 h-4 cursor-pointer"
                      />
                      <span className="text-xs font-semibold text-slate-700">
                        Create in-app security notification in user's dashboard inbox
                      </span>
                    </label>
                  </div>

                  {/* Admin Note */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Admin Note / Reason (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={adminPasswordNote}
                      onChange={(e) => setAdminPasswordNote(e.target.value)}
                      placeholder="e.g. Password reset requested via Live Support Ticket #4092"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  {/* Buttons */}
                  <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setPasswordUser(null)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                    >
                      Close
                    </button>
                    <button
                      type="submit"
                      disabled={passwordSubmitting}
                      className="px-5 py-2.5 rounded-xl text-xs font-extrabold text-white bg-amber-600 hover:bg-amber-500 shadow-md shadow-amber-600/20 flex items-center space-x-1.5 cursor-pointer disabled:opacity-50 transition-all"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>{passwordSubmitting ? "Updating Password..." : "Update Password Now"}</span>
                    </button>
                  </div>
                </form>
              ) : (
                /* Recovery Link Tab */
                <div className="space-y-4">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 leading-relaxed">
                    <p className="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                      <Link2 className="w-4 h-4 text-indigo-600" />
                      Direct Password Recovery Link Generator
                    </p>
                    <p>
                      Generate a direct one-click authorization link. You can send this link directly to the user via WhatsApp, Telegram, SMS, or Support Chat if they are not receiving password reset emails in their inbox.
                    </p>
                  </div>

                  {!generatedResetLink ? (
                    <div className="text-center py-6">
                      <button
                        type="button"
                        onClick={handleGenerateRecoveryLink}
                        disabled={loadingResetLink}
                        className="px-5 py-2.5 rounded-xl text-xs font-extrabold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/20 flex items-center gap-2 mx-auto cursor-pointer disabled:opacity-50 transition-all"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${loadingResetLink ? "animate-spin" : ""}`} />
                        <span>{loadingResetLink ? "Generating Link..." : "Generate Direct Recovery Link"}</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                          Generated Recovery Link (Valid for 60 mins)
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(generatedResetLink);
                            setCopiedLink(true);
                            setTimeout(() => setCopiedLink(false), 2000);
                          }}
                          className="text-xs text-indigo-600 hover:text-indigo-700 font-bold flex items-center gap-1 cursor-pointer"
                        >
                          {copiedLink ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-emerald-600">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy Link</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="p-3 bg-white border border-slate-200 rounded-lg text-xs font-mono text-slate-800 break-all select-all">
                        {generatedResetLink}
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <button
                          type="button"
                          onClick={handleGenerateRecoveryLink}
                          disabled={loadingResetLink}
                          className="text-xs text-slate-500 hover:text-slate-800 font-medium flex items-center gap-1 cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Generate New Link</span>
                        </button>
                        <a
                          href={generatedResetLink}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                        >
                          <span>Open Link</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  )}

                  <div className="pt-2 flex items-center justify-end border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setPasswordUser(null)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Adjust Balance Modal */}
      {isModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 w-full max-w-md space-y-4 shadow-2xl relative text-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-extrabold text-slate-900">Adjust User Balance</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-slate-500">
              Target User: <strong className="text-slate-900">{selectedUser.email}</strong>
            </div>

            {msg && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center space-x-2 font-semibold ${
                  msg.type === "success"
                    ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
                    : "bg-rose-50 border border-rose-200 text-rose-700"
                }`}
              >
                {msg.type === "success" ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                )}
                <span>{msg.text}</span>
              </div>
            )}

            <form onSubmit={handleAdjustBalance} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Target Wallet
                </label>
                <select
                  value={targetWallet}
                  onChange={(e: any) => setTargetWallet(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                >
                  <option value="deposit_wallet">
                    Deposit Wallet (${Number(selectedUser.deposit_wallet || 0).toFixed(2)})
                  </option>
                  <option value="interest_wallet">
                    Interest Wallet (${Number(selectedUser.interest_wallet || 0).toFixed(2)})
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Action Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAction("add")}
                    className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center space-x-1 cursor-pointer border transition-all ${
                      action === "add"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-300 font-bold"
                        : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Add Funds</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAction("subtract")}
                    className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center space-x-1 cursor-pointer border transition-all ${
                      action === "subtract"
                        ? "bg-rose-50 text-rose-700 border-rose-300 font-bold"
                        : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <MinusCircle className="w-3.5 h-3.5" />
                    <span>Subtract Funds</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Amount ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="100.00"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Admin Remark / Note
                </label>
                <input
                  type="text"
                  value={remark}
                  onChange={(e) => setRemark(e.target.value)}
                  placeholder="Reason for adjustment..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full minimal-btn-primary py-2.5 rounded-xl text-xs font-bold cursor-pointer shadow-md shadow-indigo-600/15"
              >
                {submitting ? "Processing..." : "Confirm Adjustment"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Financial Statement Modal */}
      {statementUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 w-full max-w-2xl space-y-4 shadow-2xl relative text-slate-800 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-shrink-0">
              <div className="flex items-center space-x-2">
                <FileText className="w-5 h-5 text-indigo-600" />
                <h3 className="text-sm font-extrabold text-slate-900">Financial Audit Statement</h3>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-bold flex items-center space-x-1"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
                <button
                  onClick={() => setStatementUser(null)}
                  className="text-slate-400 hover:text-slate-700 p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex justify-between items-center text-xs flex-shrink-0">
              <div>
                <div className="font-extrabold text-slate-900">
                  {statementUser.full_name || "Investor"}
                </div>
                <div className="text-slate-500 font-mono">{statementUser.email}</div>
              </div>
              <div className="text-right">
                <div className="text-[10px] text-slate-400 uppercase font-bold">Total Balances</div>
                <div className="font-mono font-extrabold text-indigo-600 text-sm">
                  $
                  {(
                    Number(statementUser.deposit_wallet || 0) +
                    Number(statementUser.interest_wallet || 0)
                  ).toFixed(2)}
                </div>
              </div>
            </div>

            <div className="overflow-y-auto flex-1 pr-1">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px] tracking-wider">
                    <th className="pb-2">Type</th>
                    <th className="pb-2">Wallet</th>
                    <th className="pb-2">Amount</th>
                    <th className="pb-2">Description</th>
                    <th className="pb-2 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loadingStatement ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-400">
                        Loading ledger data...
                      </td>
                    </tr>
                  ) : userTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-400">
                        No transaction logs recorded for this investor.
                      </td>
                    </tr>
                  ) : (
                    userTransactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-50">
                        <td className="py-2.5 font-bold uppercase text-[10px] text-indigo-600">
                          {tx.type}
                        </td>
                        <td className="py-2.5 font-mono text-slate-500 text-[11px]">
                          {(tx.wallet || tx.wallet_type || "deposit_wallet").replace("_", " ")}
                        </td>
                        <td
                          className={`py-2.5 font-mono font-bold ${
                            Number(tx.amount) >= 0 ? "text-emerald-600" : "text-rose-600"
                          }`}
                        >
                          {Number(tx.amount) >= 0 ? "+" : ""}${Number(tx.amount).toFixed(2)}
                        </td>
                        <td className="py-2.5 text-slate-600 text-[11px] truncate max-w-xs">
                          {tx.description || "-"}
                        </td>
                        <td className="py-2.5 text-right text-slate-500 text-[10px]">
                          {new Date(tx.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      {/* Permanent Account Delete Confirmation Modal */}
      {deleteUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-red-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5 text-red-600">
                <div className="w-9 h-9 rounded-xl bg-red-100 flex items-center justify-center text-red-600 font-bold">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm">Delete Investor Account</h3>
                  <p className="text-[11px] text-slate-500">Permanent and irreversible action</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDeleteUser(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl space-y-2">
              <div className="flex items-start gap-2 text-red-800 text-xs">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-600" />
                <div>
                  <span className="font-bold">Warning:</span> You are about to permanently delete the account for{" "}
                  <span className="font-mono font-bold text-red-950 underline">{deleteUser.email}</span>
                  {deleteUser.full_name ? ` (${deleteUser.full_name})` : ""}.
                </div>
              </div>
              <p className="text-[11px] text-red-700 leading-relaxed">
                This will wipe out all corresponding deposits, withdrawals, active investments, wallet balances, and credentials from both the database and authentication provider.
              </p>
            </div>

            {deleteError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{deleteError}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteUser(null)}
                disabled={deletingUser}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteUser}
                disabled={deletingUser}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 transition-all flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
              >
                {deletingUser ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting Account…</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Yes, Permanently Delete</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Create New User Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm">Create New User</h3>
                  <p className="text-[11px] text-slate-500">Provision an investor or administrator account directly</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {createMsg && (
              <div
                className={`mb-4 p-3 rounded-xl text-xs font-medium flex items-center gap-2 border ${
                  createMsg.type === "error"
                    ? "bg-rose-50 border-rose-200 text-rose-700"
                    : "bg-emerald-50 border-emerald-200 text-emerald-700"
                }`}
              >
                {createMsg.type === "error" ? (
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                )}
                <span>{createMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleCreateUser} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={createFullName}
                    onChange={(e) => setCreateFullName(e.target.value)}
                    placeholder="e.g. Elena Rostova"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={createEmail}
                    onChange={(e) => setCreateEmail(e.target.value)}
                    placeholder="investor@domain.com"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Username (optional)</label>
                  <input
                    type="text"
                    value={createUsername}
                    onChange={(e) => setCreateUsername(e.target.value)}
                    placeholder="Auto-generated if blank"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Phone (optional)</label>
                  <input
                    type="text"
                    value={createPhone}
                    onChange={(e) => setCreatePhone(e.target.value)}
                    placeholder="+1 555 0199"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-bold text-slate-700">Password *</label>
                  <button
                    type="button"
                    onClick={() => {
                      setCreatePassword(generateSecurePassword());
                      setCopiedCreatePassword(false);
                    }}
                    className="text-[11px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Generate</span>
                  </button>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="relative flex-1">
                    <input
                      type={createShowPassword ? "text" : "password"}
                      required
                      minLength={6}
                      value={createPassword}
                      onChange={(e) => setCreatePassword(e.target.value)}
                      className="w-full px-3 py-2 pr-9 rounded-xl border border-slate-200 text-slate-900 font-mono focus:outline-none focus:border-blue-600"
                    />
                    <button
                      type="button"
                      onClick={() => setCreateShowPassword(!createShowPassword)}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {createShowPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(createPassword);
                      setCopiedCreatePassword(true);
                      setTimeout(() => setCopiedCreatePassword(false), 2000);
                    }}
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold flex items-center gap-1 cursor-pointer"
                    title="Copy password"
                  >
                    {copiedCreatePassword ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCreatePassword ? "Copied" : "Copy"}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Role</label>
                  <select
                    value={createRole}
                    onChange={(e) => setCreateRole(e.target.value as "user" | "admin")}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 bg-white focus:outline-none focus:border-blue-600"
                  >
                    <option value="user">Investor (User)</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Account Status</label>
                  <select
                    value={createStatus}
                    onChange={(e) => setCreateStatus(e.target.value as "active" | "pending_approval")}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 bg-white focus:outline-none focus:border-blue-600"
                  >
                    <option value="active">Active (Instant Access)</option>
                    <option value="pending_approval">Pending Approval</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Opening Balance ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={createInitialBalance}
                    onChange={(e) => setCreateInitialBalance(e.target.value)}
                    placeholder="0.00"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-900 font-mono focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 pt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={createSendWelcomeEmail}
                  onChange={(e) => setCreateSendWelcomeEmail(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-slate-600 font-medium">
                  Send welcome email with login credentials via Resend
                </span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  disabled={creatingUser}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingUser}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 transition-all flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {creatingUser ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Creating Account…</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Create User</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
