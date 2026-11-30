"use client";

import { useEffect, useState, useRef } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import {
  ShieldCheck, Upload, CheckCircle2, AlertCircle, Clock, FileText,
  X, Eye, ArrowRight, ShieldAlert, Sparkles, RefreshCw
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getActiveUser } from "@/lib/auth/activeUser";
import { uploadKycDocument } from "@/lib/supabase/storage";

export default function KycPage() {
  const [userEmail, setUserEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [kycRequests, setKycRequests] = useState<any[]>([]);
  const [docType, setDocType] = useState("National ID");
  const [docNumber, setDocNumber] = useState("");
  
  const [frontFile, setFrontFile] = useState<File | null>(null);
  const [frontPreview, setFrontPreview] = useState<string | null>(null);
  const [backFile, setBackFile] = useState<File | null>(null);
  const [backPreview, setBackPreview] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState("");
  const [msg, setMsg] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const frontInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchKycData();
  }, []);

  const fetchKycData = async () => {
    const supabase = createClient();
    const activeUser = await getActiveUser(supabase);
    if (activeUser) {
      setUserEmail(activeUser.email);
      setUserId(activeUser.id);
      const { data: requests } = await supabase
        .from("kyc_requests")
        .select("*")
        .eq("user_id", activeUser.id)
        .order("submitted_at", { ascending: false });

      if (requests) setKycRequests(requests);
    }
  };

  const handleFrontFileChange = (file: File | null) => {
    if (!file) {
      setFrontFile(null);
      setFrontPreview(null);
      return;
    }
    const allowed = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
    if (!allowed.includes(file.type)) {
      setMsg({ text: "Please select a valid image file (JPG, PNG, WEBP) or PDF.", type: "error" });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setMsg({ text: "File size exceeds 10MB limit.", type: "error" });
      return;
    }
    setFrontFile(file);
    setMsg(null);
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => setFrontPreview(reader.result as string);
      reader.readAsDataURL(file);
    } else {
      setFrontPreview("pdf");
    }
  };

  const handleBackFileChange = (file: File | null) => {
    if (!file) {
      setBackFile(null);
      setBackPreview(null);
      return;
    }
    const allowed = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
    if (!allowed.includes(file.type)) {
      setMsg({ text: "Please select a valid image file (JPG, PNG, WEBP) or PDF.", type: "error" });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setMsg({ text: "File size exceeds 10MB limit.", type: "error" });
      return;
    }
    setBackFile(file);
    setMsg(null);
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => setBackPreview(reader.result as string);
      reader.readAsDataURL(file);
    } else {
      setBackPreview("pdf");
    }
  };

  const handleSubmitKyc = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg(null);

    if (!userId) {
      setMsg({ text: "Session expired. Please log in again.", type: "error" });
      setSubmitting(false);
      return;
    }

    if (!frontFile) {
      setMsg({ text: "Please upload the front copy of your official identification document.", type: "error" });
      setSubmitting(false);
      return;
    }

    try {
      setUploadProgressText("Encrypting & uploading document front…");
      const frontRes = await uploadKycDocument(frontFile, userId, "front");
      if (frontRes.error || !frontRes.url) {
        throw new Error(frontRes.error || "Failed to upload document front.");
      }

      let finalBackUrl: string | null = null;
      if (backFile) {
        setUploadProgressText("Encrypting & uploading document back…");
        const backRes = await uploadKycDocument(backFile, userId, "back");
        if (backRes.error || !backRes.url) {
          throw new Error(backRes.error || "Failed to upload document back.");
        }
        finalBackUrl = backRes.url;
      }

      setUploadProgressText("Registering compliance verification…");
      const res = await fetch("/api/kyc/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          document_type: docType,
          document_number: docNumber.trim(),
          document_front_url: frontRes.url,
          document_back_url: finalBackUrl,
        }),
      });

      const resData = await res.json();
      if (!resData.success) {
        throw new Error(resData.error || "Failed to submit verification request.");
      }

      setMsg({
        text: "KYC documents submitted successfully! Our compliance team will review your identity.",
        type: "success",
      });
      setDocNumber("");
      setFrontFile(null);
      setFrontPreview(null);
      setBackFile(null);
      setBackPreview(null);
      fetchKycData();
    } catch (err: any) {
      console.error("KYC submission error:", err);
      setMsg({ text: err.message || "Failed to submit KYC documents. Please try again.", type: "error" });
    } finally {
      setSubmitting(false);
      setUploadProgressText("");
    }
  };

  const latestRequest = kycRequests[0];
  const currentStatus = latestRequest ? latestRequest.status : "unverified";

  return (
    <DashboardLayout userEmail={userEmail}>
      <div className="space-y-8 max-w-4xl pb-16">
        
        {/* Header Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold text-blue-600 tracking-[0.2em] uppercase mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
              <span>[ REGULATORY COMPLIANCE · KYC ]</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 font-sans">
              Identity Verification (KYC)
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Verify your identity to unlock higher daily withdrawal limits and direct automated bank settlements.
            </p>
          </div>
        </div>

        {/* Status Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-xs ${
                currentStatus === "approved"
                  ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                  : currentStatus === "pending"
                  ? "bg-blue-50 text-blue-600 border border-blue-200"
                  : currentStatus === "rejected"
                  ? "bg-rose-50 text-rose-600 border border-rose-200"
                  : "bg-slate-50 text-slate-500 border border-slate-200"
              }`}
            >
              {currentStatus === "approved" ? (
                <CheckCircle2 className="w-7 h-7" />
              ) : currentStatus === "pending" ? (
                <Clock className="w-7 h-7 animate-pulse" />
              ) : currentStatus === "rejected" ? (
                <AlertCircle className="w-7 h-7" />
              ) : (
                <ShieldCheck className="w-7 h-7 text-slate-400" />
              )}
            </div>

            <div>
              <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                Account Status
              </div>
              <div className="text-xl font-bold text-slate-900 capitalize mt-0.5 flex items-center gap-2">
                <span>{currentStatus === "unverified" ? "Not Verified" : currentStatus}</span>
                {currentStatus === "approved" && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-100 text-emerald-800">
                    Tier 2 Verified
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-600 leading-relaxed max-w-sm">
            {currentStatus === "approved" && (
              <span className="text-emerald-700 font-medium">
                Your identity has been fully approved by compliance. Unlimited 24/7 withdrawals and institutional yield vaults are unlocked on your profile.
              </span>
            )}
            {currentStatus === "pending" && (
              <span className="text-blue-800 font-medium">
                Your identification documents are currently under review by our compliance desk. Approvals typically complete within 1–6 hours.
              </span>
            )}
            {currentStatus === "rejected" && (
              <span className="text-rose-700 font-medium">
                Submission rejected: {latestRequest?.admin_feedback || "The uploaded documents could not be verified. Please review the guidelines below and re-submit a clear copy."}
              </span>
            )}
            {currentStatus === "unverified" && (
              <span>
                Please provide an official government-issued ID (Passport, National ID, or Driver&apos;s License) to complete verification.
              </span>
            )}
          </div>
        </div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4">
            <div className="text-blue-600 mb-1.5 font-bold text-xs flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> Unlimited Payouts
            </div>
            <p className="text-[11px] text-slate-500 leading-normal">
              Lift daily limits on on-chain crypto and bank transfer withdrawals.
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4">
            <div className="text-emerald-600 mb-1.5 font-bold text-xs flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> Cold Storage Custody
            </div>
            <p className="text-[11px] text-slate-500 leading-normal">
              Direct access to segregated multi-sig institutional treasury vaults.
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4">
            <div className="text-indigo-600 mb-1.5 font-bold text-xs flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> Fast Automated Audit
            </div>
            <p className="text-[11px] text-slate-500 leading-normal">
              Instant cryptographic proof-of-reserves statements issued monthly.
            </p>
          </div>
        </div>

        {/* Document Submission Form (Only show when unverified or rejected) */}
        {(currentStatus === "unverified" || currentStatus === "rejected") && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Upload className="w-4.5 h-4.5 text-blue-600" />
                  <span>Submit Identification Documents</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Ensure all details on your document are fully legible with no blur, glare, or cut corners.
                </p>
              </div>
            </div>

            {msg && (
              <div
                className={`p-4 rounded-xl text-xs flex items-start space-x-2.5 font-medium ${
                  msg.type === "success"
                    ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                    : "bg-rose-50 border border-rose-200 text-rose-800"
                }`}
              >
                {msg.type === "success" ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                )}
                <span>{msg.text}</span>
              </div>
            )}

            <form onSubmit={handleSubmitKyc} className="space-y-6">
              
              {/* Type and Number */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                    Document Type *
                  </label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white transition-colors"
                  >
                    <option value="National ID">National ID Card</option>
                    <option value="Passport">International Passport</option>
                    <option value="Driver License">Driver&apos;s License</option>
                    <option value="Residence Permit">Residence Permit</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                    Document / ID Number
                  </label>
                  <input
                    type="text"
                    value={docNumber}
                    onChange={(e) => setDocNumber(e.target.value)}
                    placeholder="e.g. A12345678 or DL-99238"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white transition-colors"
                  />
                </div>
              </div>

              {/* Upload Dropzones */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                
                {/* Front Image Dropzone */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Document Front Side *
                    </label>
                    {frontFile && (
                      <button
                        type="button"
                        onClick={() => handleFrontFileChange(null)}
                        className="text-[11px] text-rose-600 hover:text-rose-700 font-semibold cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <input
                    ref={frontInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    className="hidden"
                    onChange={(e) => handleFrontFileChange(e.target.files?.[0] || null)}
                  />

                  {frontPreview ? (
                    <div className="relative rounded-2xl border-2 border-blue-500/30 bg-slate-50 p-3 overflow-hidden text-center">
                      {frontPreview === "pdf" ? (
                        <div className="py-8 text-slate-600">
                          <FileText className="w-10 h-10 mx-auto text-blue-600 mb-2" />
                          <div className="text-xs font-semibold">{frontFile?.name}</div>
                          <div className="text-[10px] text-slate-400 mt-1">PDF Document</div>
                        </div>
                      ) : (
                        <div className="relative group">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={frontPreview}
                            alt="Document Front Preview"
                            className="w-full h-40 object-cover rounded-xl"
                          />
                          <div className="mt-2 text-xs text-slate-600 truncate font-mono">
                            {frontFile?.name}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div
                      onClick={() => frontInputRef.current?.click()}
                      className="border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-2xl p-6 text-center cursor-pointer bg-slate-50/50 hover:bg-blue-50/30 transition-all group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3 group-hover:scale-105 transition-transform">
                        <Upload className="w-5 h-5" />
                      </div>
                      <div className="text-xs font-bold text-slate-800">
                        Upload Document Front
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1">
                        PNG, JPG, WEBP, or PDF up to 10MB
                      </div>
                    </div>
                  )}
                </div>

                {/* Back Image Dropzone */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Document Back Side (Optional)
                    </label>
                    {backFile && (
                      <button
                        type="button"
                        onClick={() => handleBackFileChange(null)}
                        className="text-[11px] text-rose-600 hover:text-rose-700 font-semibold cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <input
                    ref={backInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    className="hidden"
                    onChange={(e) => handleBackFileChange(e.target.files?.[0] || null)}
                  />

                  {backPreview ? (
                    <div className="relative rounded-2xl border-2 border-blue-500/30 bg-slate-50 p-3 overflow-hidden text-center">
                      {backPreview === "pdf" ? (
                        <div className="py-8 text-slate-600">
                          <FileText className="w-10 h-10 mx-auto text-blue-600 mb-2" />
                          <div className="text-xs font-semibold">{backFile?.name}</div>
                          <div className="text-[10px] text-slate-400 mt-1">PDF Document</div>
                        </div>
                      ) : (
                        <div className="relative group">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={backPreview}
                            alt="Document Back Preview"
                            className="w-full h-40 object-cover rounded-xl"
                          />
                          <div className="mt-2 text-xs text-slate-600 truncate font-mono">
                            {backFile?.name}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div
                      onClick={() => backInputRef.current?.click()}
                      className="border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-2xl p-6 text-center cursor-pointer bg-slate-50/50 hover:bg-blue-50/30 transition-all group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center mx-auto mb-3 group-hover:scale-105 transition-transform">
                        <Upload className="w-5 h-5" />
                      </div>
                      <div className="text-xs font-bold text-slate-800">
                        Upload Document Back
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1">
                        Required for ID cards and Driver Licenses
                      </div>
                    </div>
                  )}
                </div>

              </div>

              {/* Submit CTA */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold uppercase tracking-wider transition-all shadow-[0_2px_10px_rgba(37,99,235,0.35)] cursor-pointer active:scale-[0.98] disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>{uploadProgressText || "Encrypting & Submitting…"}</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Documents for Verification</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>
        )}

        {/* KYC History Table */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2 font-sans">
              <FileText className="w-4 h-4 text-blue-600" />
              <span>Compliance Submission History</span>
            </h3>
            <span className="text-[11px] font-mono text-slate-400">
              {kycRequests.length} record{kycRequests.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px] tracking-wider">
                  <th className="pb-3">Doc Type</th>
                  <th className="pb-3">Document ID</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Compliance Notes</th>
                  <th className="pb-3">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {kycRequests.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400 text-xs font-medium">
                      No KYC document verification requests submitted yet.
                    </td>
                  </tr>
                ) : (
                  kycRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 font-bold text-slate-900">{req.document_type}</td>
                      <td className="py-3.5 font-mono text-slate-700">{req.document_number || "-"}</td>
                      <td className="py-3.5">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                            req.status === "approved"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : req.status === "rejected"
                              ? "bg-rose-50 text-rose-700 border border-rose-200"
                              : "bg-blue-50 text-blue-700 border border-blue-200"
                          }`}
                        >
                          {req.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-slate-500 text-[11px] max-w-xs truncate">
                        {req.admin_feedback || "Pending compliance officer review"}
                      </td>
                      <td className="py-3.5 text-slate-500 text-[11px] font-mono">
                        {new Date(req.submitted_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
