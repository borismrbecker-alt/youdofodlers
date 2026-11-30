"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import {
  FileCheck, CheckCircle2, XCircle, Clock, ExternalLink,
  AlertCircle, X, Eye, ZoomIn, ShieldCheck, RefreshCw
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function AdminKycPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>("pending");
  const [selectedReq, setSelectedReq] = useState<any | null>(null);
  const [feedback, setFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<{ text: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    fetchKycRequests();
  }, []);

  const fetchKycRequests = async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("kyc_requests")
      .select("*, profiles(email, full_name)")
      .order("submitted_at", { ascending: false });

    if (data) setRequests(data);
  };

  const handleReviewAction = async (reqId: string, status: "approved" | "rejected") => {
    setSubmitting(true);
    setMsg(null);

    try {
      const res = await fetch("/api/admin/kyc/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reqId,
          status,
          feedback: feedback.trim(),
        }),
      });

      const resData = await res.json();
      if (!resData.success) {
        throw new Error(resData.error || "Failed to process review.");
      }

      setMsg({
        text: status === "approved" ? "KYC verification approved!" : "KYC request rejected.",
        type: "success",
      });

      setTimeout(() => {
        setSelectedReq(null);
        fetchKycRequests();
      }, 1200);
    } catch (err: any) {
      setMsg({ text: err.message || "Failed to update review status.", type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const filteredRequests = requests.filter((r) =>
    filterStatus === "all" ? true : r.status === filterStatus
  );

  const pendingCount = requests.filter((r) => r.status === "pending").length;

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900">KYC Compliance & Verification Queue</h1>
            {pendingCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                {pendingCount} Pending
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Review identity document submissions, inspect cryptographic proofs, and verify investor accounts.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center space-x-2">
          {["pending", "approved", "rejected", "all"].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase transition-all cursor-pointer ${
                filterStatus === status
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* KYC Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-500 uppercase text-[10px] tracking-wider font-semibold">
                <th className="py-3.5 px-6">Investor</th>
                <th className="py-3.5 px-6">Document Type</th>
                <th className="py-3.5 px-6">Document ID</th>
                <th className="py-3.5 px-6">Status</th>
                <th className="py-3.5 px-6">Submitted Date</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 text-xs font-medium">
                    No KYC document requests matching &quot;{filterStatus}&quot; filter.
                  </td>
                </tr>
              ) : (
                filteredRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-extrabold text-slate-900">{req.profiles?.full_name || "Investor"}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{req.profiles?.email}</div>
                    </td>
                    <td className="py-4 px-6 font-bold text-slate-900">{req.document_type}</td>
                    <td className="py-4 px-6 font-mono font-bold text-slate-700">{req.document_number || "—"}</td>
                    <td className="py-4 px-6">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                          req.status === "approved"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : req.status === "rejected"
                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-slate-500 text-[11px] font-mono">
                      {new Date(req.submitted_at).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedReq(req);
                          setFeedback("");
                          setMsg(null);
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect Document</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* KYC Inspection Modal */}
      {selectedReq && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 w-full max-w-2xl space-y-6 shadow-2xl relative text-slate-800 my-8">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Inspect KYC Document Submission
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  ID: <span className="font-mono text-slate-700">{selectedReq.id}</span>
                </p>
              </div>
              <button
                onClick={() => setSelectedReq(null)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Investor Summary Box */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] font-mono uppercase font-semibold">Investor</span>
                <span className="font-bold text-slate-900">{selectedReq.profiles?.full_name || "Investor"}</span>
                <div className="font-mono text-[11px] text-slate-500 truncate">{selectedReq.profiles?.email}</div>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] font-mono uppercase font-semibold">Document Type</span>
                <span className="font-bold text-slate-900">{selectedReq.document_type}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] font-mono uppercase font-semibold">Document Number</span>
                <span className="font-mono font-bold text-slate-900">{selectedReq.document_number || "—"}</span>
              </div>
            </div>

            {/* Document Visual Previews */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">
                Uploaded Verification Files
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Front Image */}
                <div className="border border-slate-200 rounded-2xl p-3 bg-slate-50/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-700">Document Front</span>
                    <a
                      href={selectedReq.document_front_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-blue-600 hover:underline inline-flex items-center gap-1 font-semibold"
                    >
                      <span>Open Full</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  {selectedReq.document_front_url ? (
                    <div className="rounded-xl overflow-hidden border border-slate-200 bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={selectedReq.document_front_url}
                        alt="Front ID"
                        className="w-full h-48 object-contain bg-slate-900/5"
                      />
                    </div>
                  ) : (
                    <div className="h-48 flex items-center justify-center text-xs text-slate-400">
                      No front image provided
                    </div>
                  )}
                </div>

                {/* Back Image */}
                <div className="border border-slate-200 rounded-2xl p-3 bg-slate-50/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-700">Document Back</span>
                    {selectedReq.document_back_url && (
                      <a
                        href={selectedReq.document_back_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-blue-600 hover:underline inline-flex items-center gap-1 font-semibold"
                      >
                        <span>Open Full</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                  {selectedReq.document_back_url ? (
                    <div className="rounded-xl overflow-hidden border border-slate-200 bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={selectedReq.document_back_url}
                        alt="Back ID"
                        className="w-full h-48 object-contain bg-slate-900/5"
                      />
                    </div>
                  ) : (
                    <div className="h-48 flex items-center justify-center text-xs text-slate-400">
                      Not required / Not provided
                    </div>
                  )}
                </div>

              </div>
            </div>

            {/* Notification Alert */}
            {msg && (
              <div
                className={`p-3.5 rounded-xl text-xs flex items-center space-x-2 font-semibold ${
                  msg.type === "success"
                    ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                    : "bg-rose-50 border border-rose-200 text-rose-800"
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

            {/* Review Decision Controls */}
            {selectedReq.status === "pending" ? (
              <div className="space-y-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Compliance Feedback / Reason Note
                  </label>
                  <input
                    type="text"
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Enter compliance decision rationale..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white transition-colors"
                  />
                  
                  {/* Preset quick pills */}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {[
                      "Document approved & verified",
                      "Image blurry or unreadable",
                      "Expired identification",
                      "Document corners cut off",
                    ].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setFeedback(preset)}
                        className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
                      >
                        + {preset}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleReviewAction(selectedReq.id, "rejected")}
                    className="py-3 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>{submitting ? "Processing…" : "Reject Document"}</span>
                  </button>

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleReviewAction(selectedReq.id, "approved")}
                    className="py-3 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/20 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{submitting ? "Processing…" : "Approve & Verify Account"}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-600 flex items-center justify-between">
                <span>
                  Status: <strong className="uppercase text-slate-900">{selectedReq.status}</strong>
                  {selectedReq.admin_feedback && ` — Note: ${selectedReq.admin_feedback}`}
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  {selectedReq.reviewed_at ? new Date(selectedReq.reviewed_at).toLocaleString() : ""}
                </span>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
