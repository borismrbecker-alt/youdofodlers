import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/email/resend";
import {
  getWelcomeEmail,
  getAccountPendingApprovalEmail,
  getAccountApprovedEmail,
  getDepositReceivedEmail,
  getDepositApprovedEmail,
  getDepositRejectedEmail,
  getWithdrawalRequestedEmail,
  getWithdrawalApprovedEmail,
  getWithdrawalRejectedEmail,
  getInvestmentStartedEmail,
  getKycStatusEmail,
  getPasswordResetEmail,
  getPasswordChangedNotificationEmail,
  getResendVerificationEmail,
} from "@/lib/email/templates";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      type,
      to,
      name,
      amount,
      gateway,
      trxId,
      method,
      destination,
      newBalance,
      feedback,
      targetWallet,
      planName,
      roiPercentage,
      totalPeriods,
      status,
      resetUrl,
      verifyUrl,
      expiresInMinutes,
    } = body;

    if (!to) {
      return NextResponse.json({ success: false, error: "Recipient email is required" }, { status: 400 });
    }

    let emailData: { subject: string; html: string } | null = null;

    switch (type) {
      case "account_pending_approval":
        emailData = getAccountPendingApprovalEmail(name || "Investor", to);
        break;
      case "account_approved":
        emailData = getAccountApprovedEmail(name || "Investor", to);
        break;
      case "welcome":
        emailData = getWelcomeEmail(name || "Investor", to);
        break;
      case "deposit_received":
        emailData = getDepositReceivedEmail(name || "Investor", Number(amount || 0), gateway || "Crypto", trxId || "");
        break;
      case "deposit_approved":
        emailData = getDepositApprovedEmail(name || "Investor", Number(amount || 0), gateway || "Crypto", Number(newBalance || 0));
        break;
      case "deposit_rejected":
        emailData = getDepositRejectedEmail(name || "Investor", Number(amount || 0), feedback || "");
        break;
      case "withdrawal_requested":
        emailData = getWithdrawalRequestedEmail(name || "Investor", Number(amount || 0), method || "Crypto", destination || "");
        break;
      case "withdrawal_approved":
        emailData = getWithdrawalApprovedEmail(name || "Investor", Number(amount || 0), method || "Crypto");
        break;
      case "withdrawal_rejected":
        emailData = getWithdrawalRejectedEmail(name || "Investor", Number(amount || 0), feedback || "", targetWallet || "interest_wallet");
        break;
      case "investment_started":
        emailData = getInvestmentStartedEmail(name || "Investor", planName || "Growth Plan", Number(amount || 0), Number(roiPercentage || 0), Number(totalPeriods || 0));
        break;
      case "kyc_status":
        emailData = getKycStatusEmail(name || "Investor", status || "approved", feedback);
        break;
      case "password_reset":
        if (!resetUrl) {
          return NextResponse.json({ success: false, error: "resetUrl is required for password_reset" }, { status: 400 });
        }
        emailData = getPasswordResetEmail({
          name: name || "Investor",
          email: to,
          resetUrl,
          expiresInMinutes: expiresInMinutes || 60,
        });
        break;
      case "password_changed":
        emailData = getPasswordChangedNotificationEmail({
          name: name || "Investor",
          email: to,
        });
        break;
      case "resend_verification":
        if (!verifyUrl) {
          return NextResponse.json({ success: false, error: "verifyUrl is required for resend_verification" }, { status: 400 });
        }
        emailData = getResendVerificationEmail({
          name: name || "Investor",
          email: to,
          verifyUrl,
        });
        break;
      default:
        return NextResponse.json({ success: false, error: `Unknown email type: ${type}` }, { status: 400 });
    }

    const res = await sendEmail({
      to,
      subject: emailData.subject,
      html: emailData.html,
    });

    // Also notify the administrator on investor transaction events
    const adminEmail = (process.env.ADMIN_EMAIL || process.env.SMTP_USER || "").trim();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://youhodlers-kw89.onrender.com";

    if (adminEmail && adminEmail.toLowerCase() !== String(to).trim().toLowerCase()) {
      let adminSubject = "";
      let adminHtml = "";

      if (type === "deposit_received") {
        adminSubject = `[Admin Alert] New Deposit Request: $${Number(amount || 0).toFixed(2)} (${to})`;
        adminHtml = `
          <h2>New Deposit Submitted</h2>
          <p>An investor submitted a new deposit request on <strong>YouHodler</strong>.</p>
          <ul>
            <li><strong>Investor:</strong> ${name || "Investor"} (${to})</li>
            <li><strong>Amount:</strong> $${Number(amount || 0).toFixed(2)}</li>
            <li><strong>Gateway:</strong> ${gateway || "Crypto"}</li>
            <li><strong>Transaction ID:</strong> ${trxId || "N/A"}</li>
            <li><strong>Time:</strong> ${new Date().toISOString()}</li>
          </ul>
          <p><a href="${siteUrl}/admin/deposits" style="display:inline-block;padding:10px 20px;background:#2563EB;color:#fff;text-decoration:none;border-radius:8px;font-weight:bold;">Review Deposit &rarr;</a></p>
        `;
      } else if (type === "withdrawal_requested") {
        adminSubject = `[Admin Alert] New Withdrawal Request: $${Number(amount || 0).toFixed(2)} (${to})`;
        adminHtml = `
          <h2>New Withdrawal Request</h2>
          <p>An investor requested a withdrawal on <strong>YouHodler</strong>.</p>
          <ul>
            <li><strong>Investor:</strong> ${name || "Investor"} (${to})</li>
            <li><strong>Amount:</strong> $${Number(amount || 0).toFixed(2)}</li>
            <li><strong>Method:</strong> ${method || "Crypto"}</li>
            <li><strong>Destination:</strong> ${destination || "See admin panel"}</li>
            <li><strong>Time:</strong> ${new Date().toISOString()}</li>
          </ul>
          <p><a href="${siteUrl}/admin/withdrawals" style="display:inline-block;padding:10px 20px;background:#2563EB;color:#fff;text-decoration:none;border-radius:8px;font-weight:bold;">Review Withdrawal &rarr;</a></p>
        `;
      } else if (type === "investment_started") {
        adminSubject = `[Admin Alert] New Investment Started: $${Number(amount || 0).toFixed(2)} (${to})`;
        adminHtml = `
          <h2>New Investment Allocation</h2>
          <p>An investor activated a new investment plan on <strong>YouHodler</strong>.</p>
          <ul>
            <li><strong>Investor:</strong> ${name || "Investor"} (${to})</li>
            <li><strong>Plan:</strong> ${planName || "Growth Plan"}</li>
            <li><strong>Amount:</strong> $${Number(amount || 0).toFixed(2)}</li>
            <li><strong>ROI:</strong> ${Number(roiPercentage || 0)}% &times; ${Number(totalPeriods || 0)} periods</li>
            <li><strong>Time:</strong> ${new Date().toISOString()}</li>
          </ul>
          <p><a href="${siteUrl}/admin/investments" style="display:inline-block;padding:10px 20px;background:#2563EB;color:#fff;text-decoration:none;border-radius:8px;font-weight:bold;">View Investments &rarr;</a></p>
        `;
      }

      if (adminSubject && adminHtml) {
        sendEmail({
          to: adminEmail,
          subject: adminSubject,
          html: adminHtml,
        }).catch((e) => console.warn("[Email API] Failed to send admin transaction alert:", e));
      }
    }

    return NextResponse.json(res);
  } catch (err: any) {
    console.error("[Email API] Error:", err);
    return NextResponse.json({ success: false, error: err?.message || "Internal server error" }, { status: 500 });
  }
}
