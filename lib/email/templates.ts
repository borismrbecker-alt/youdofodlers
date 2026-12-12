// Email layout and notification templates for YouHodler
import { getSiteUrl } from "@/lib/site-url";

interface BaseEmailProps {
  title: string;
  preheader: string;
  content: string;
}

export function baseEmailHtml({ title, preheader, content }: BaseEmailProps): string {
  const siteUrl = getSiteUrl();
  const siteHost = siteUrl.replace(/^https?:\/\//, "");
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      background-color: #0E101D;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #E2E4EC;
    }
    .wrapper {
      width: 100%;
      background-color: #0E101D;
      padding: 40px 0;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #15182B;
      border: 1px solid #232742;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
    }
    .header {
      background: linear-gradient(180deg, #1A1E36 0%, #15182B 100%);
      padding: 32px 36px 24px 36px;
      border-bottom: 1px solid #232742;
      text-align: left;
    }
    .brand {
      font-size: 22px;
      font-weight: 800;
      color: #FFFFFF;
      letter-spacing: -0.5px;
      text-decoration: none;
      display: inline-block;
    }
    .brand span {
      color: #E9B737;
    }
    .tagline {
      font-family: ui-monospace, Menlo, Monaco, monospace;
      font-size: 10px;
      color: #E9B737;
      text-transform: uppercase;
      letter-spacing: 2px;
      margin-top: 6px;
    }
    .body-content {
      padding: 36px;
      font-size: 14px;
      line-height: 1.6;
      color: #CBD5E1;
    }
    .body-content h1 {
      font-size: 20px;
      font-weight: 700;
      color: #FFFFFF;
      margin-top: 0;
      margin-bottom: 16px;
    }
    .body-content p {
      margin: 0 0 16px 0;
    }
    .stat-box {
      background-color: #0E101D;
      border: 1px solid #232742;
      border-left: 3px solid #E9B737;
      border-radius: 8px;
      padding: 16px 20px;
      margin: 24px 0;
    }
    .stat-label {
      font-family: ui-monospace, Menlo, Monaco, monospace;
      font-size: 11px;
      color: #94A3B8;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .stat-value {
      font-family: ui-monospace, Menlo, Monaco, monospace;
      font-size: 22px;
      font-weight: 700;
      color: #FFFFFF;
      margin-top: 4px;
    }
    .btn {
      display: inline-block;
      background-color: #E9B737;
      color: #0E101D !important;
      font-weight: 700;
      font-size: 13px;
      font-family: ui-monospace, Menlo, Monaco, monospace;
      text-transform: uppercase;
      letter-spacing: 1px;
      padding: 14px 28px;
      border-radius: 8px;
      text-decoration: none;
      margin-top: 16px;
    }
    .footer {
      background-color: #0E101D;
      padding: 24px 36px;
      border-top: 1px solid #232742;
      text-align: center;
      font-size: 11px;
      color: #64748B;
      font-family: ui-monospace, Menlo, Monaco, monospace;
    }
    .footer a {
      color: #94A3B8;
      text-decoration: none;
    }
    .preheader {
      display: none !important;
      visibility: hidden;
      mso-hide: all;
      font-size: 1px;
      line-height: 1px;
      max-height: 0;
      max-width: 0;
      opacity: 0;
      overflow: hidden;
    }
  </style>
</head>
<body>
  <span class="preheader">${preheader}</span>
  <div class="wrapper">
    <div class="container">
      <div class="header">
        <div class="brand">YOUHODLER<span>.</span></div>
        <div class="tagline">[ INSTITUTIONAL DIGITAL ASSETS ]</div>
      </div>
      <div class="body-content">
        ${content}
      </div>
      <div class="footer">
        <p>&copy; ${new Date().getFullYear()} YouHodler Management. All rights reserved.</p>
        <p>Support: <a href="mailto:support@youhodler.top">support@youhodler.top</a> | <a href="${siteUrl}">${siteHost}</a></p>
      </div>
    </div>
  </div>
</body>
</html>`;
}

// 0. ACCOUNT PENDING APPROVAL EMAIL
export function getAccountPendingApprovalEmail(name: string, email: string) {
  const content = `
    <h1>Registration Received — Account Awaiting Activation</h1>
    <p>Hello ${name || "Investor"},</p>
    <p>Thank you for registering with YouHodler. Your institutional investor profile has been provisioned and is currently in the compliance activation queue.</p>
    
    <div class="stat-box">
      <div class="stat-label">ACCOUNT IDENTIFIER</div>
      <div class="stat-value" style="font-size: 15px;">${email}</div>
      <div style="margin-top: 10px; font-size: 12px; color: #F59E0B; font-family: ui-monospace, Menlo, Monaco, monospace;">
        STATUS: PENDING ADMINISTRATOR APPROVAL
      </div>
    </div>

    <p>To uphold the highest standards of capital security and regulatory compliance, our administration desk reviews and activates each new account individually. This process typically takes between <strong>15 minutes to a few hours</strong>.</p>

    <p>You will receive an automated notification as soon as your account has been approved and activated. No further action is required from you at this time.</p>

    <div style="text-align: center; margin: 30px 0;">
      <a href="${getSiteUrl()}/pending-approval" class="btn">CHECK ACTIVATION STATUS &rarr;</a>
    </div>

    <p style="font-size: 12px; color: #64748B;">If you did not initiate this registration, please notify our compliance desk immediately at support@youhodler.top.</p>
  `;

  return {
    subject: "Registration Received — Account Awaiting Activation | YouHodler",
    html: baseEmailHtml({
      title: "Account Awaiting Activation — YouHodler",
      preheader: "Your registration has been received and is awaiting administrator activation.",
      content,
    }),
  };
}

// 0.1 ACCOUNT APPROVED & ACTIVATED EMAIL
export function getAccountApprovedEmail(name: string, email: string) {
  const content = `
    <h1 style="color: #10B981;">Account Approved & Activated!</h1>
    <p>Hello ${name || "Investor"},</p>
    <p>We are pleased to inform you that your YouHodler investor account has been <strong>reviewed, approved, and fully activated</strong> by our administration desk.</p>
    
    <div class="stat-box">
      <div class="stat-label">ACCOUNT STATUS</div>
      <div class="stat-value" style="font-size: 16px; color: #10B981;">ACTIVE · APPROVED FOR TRADING</div>
      <div style="margin-top: 8px; font-size: 13px; color: #94A3B8;">
        User: <span style="color: #FFFFFF;">${email}</span>
      </div>
    </div>

    <p>You now have unrestricted access to:</p>
    <ul style="color: #94A3B8; font-size: 14px; line-height: 1.8; padding-left: 20px;">
      <li>Automated delta-neutral yield vaults (up to 15.5% weekly)</li>
      <li>Instant TRC20, ERC20, BTC, and Bank Wire deposits</li>
      <li>24/7 liquidity and automated direct-to-wallet disbursements</li>
      <li>Segregated cold-storage institutional custody</li>
    </ul>

    <div style="text-align: center; margin: 35px 0;">
      <a href="${getSiteUrl()}/login" class="btn" style="background: linear-gradient(135deg, #10B981 0%, #059669 100%);">SIGN IN TO YOUR PORTFOLIO &rarr;</a>
    </div>

    <p style="font-size: 12px; color: #64748B;">Need help getting started? Our support desk is available 24/7 at support@youhodler.top.</p>
  `;

  return {
    subject: "Account Approved & Activated — Welcome to YouHodler",
    html: baseEmailHtml({
      title: "Account Activated — YouHodler",
      preheader: "Your account has been reviewed and approved. You can now access your dashboard.",
      content,
    }),
  };
}

// 1. WELCOME EMAIL
export function getWelcomeEmail(name: string, email: string) {
  const content = `
    <h1>Welcome to YouHodler, ${name || "Investor"}!</h1>
    <p>Your institutional investor account has been successfully provisioned. You now have direct access to automated digital asset yield strategies, portfolio vaults, and daily compounding returns.</p>
    
    <div class="stat-box">
      <div class="stat-label">ACCOUNT IDENTIFIER</div>
      <div class="stat-value" style="font-size: 15px;">${email}</div>
    </div>

    <p>To begin, make a deposit via USDT (TRC-20), Bitcoin, or Bank Wire, select an investment tier, and start earning weekly settlements.</p>

    <div style="text-align: center; margin: 30px 0;">
      <a href="${getSiteUrl()}/dashboard" class="btn">ACCESS YOUR PORTFOLIO &rarr;</a>
    </div>

    <p style="font-size: 12px; color: #64748B;">If you did not create this account, please immediately contact our security desk at support@youhodler.top.</p>
  `;

  return {
    subject: "Welcome to YouHodler — Account Ready",
    html: baseEmailHtml({
      title: "Welcome to YouHodler",
      preheader: "Your institutional investor account is ready.",
      content,
    }),
  };
}

// 2. DEPOSIT RECEIVED EMAIL
export function getDepositReceivedEmail(name: string, amount: number, gateway: string, trxId: string) {
  const content = `
    <h1>Deposit Request Received</h1>
    <p>Hello ${name || "Investor"},</p>
    <p>We have received your deposit request. Our automated settlement and verification desk is processing the transaction.</p>

    <div class="stat-box">
      <div class="stat-label">DEPOSIT AMOUNT</div>
      <div class="stat-value">$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
      <div class="stat-label" style="margin-top: 10px;">GATEWAY / REFERENCE</div>
      <div style="font-family: ui-monospace; font-size: 13px; color: #CBD5E1; margin-top: 4px;">${gateway} | ${trxId}</div>
    </div>

    <p>Once verified on-chain, the funds will be credited to your Deposit Wallet and ready for plan allocation.</p>

    <div style="text-align: center; margin: 24px 0;">
      <a href="${getSiteUrl()}/dashboard/deposit" class="btn">VIEW DEPOSIT LEDGER</a>
    </div>
  `;

  return {
    subject: `Deposit Confirmation: $${amount.toFixed(2)} [Pending Verification]`,
    html: baseEmailHtml({
      title: "Deposit Confirmation",
      preheader: `Deposit of $${amount.toFixed(2)} received and pending verification.`,
      content,
    }),
  };
}

// 3. DEPOSIT APPROVED EMAIL
export function getDepositApprovedEmail(name: string, amount: number, gateway: string, newBalance: number) {
  const content = `
    <h1>Deposit Approved & Credited!</h1>
    <p>Hello ${name || "Investor"},</p>
    <p>Good news! Your deposit has been verified and your Deposit Wallet has been credited.</p>

    <div class="stat-box" style="border-left-color: #10B981;">
      <div class="stat-label">CREDITED AMOUNT</div>
      <div class="stat-value" style="color: #10B981;">+$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
      <div class="stat-label" style="margin-top: 10px;">AVAILABLE DEPOSIT WALLET</div>
      <div style="font-family: ui-monospace; font-size: 18px; font-weight: bold; color: #FFFFFF; margin-top: 4px;">$${newBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
    </div>

    <p>You can now allocate your capital into any of our high-yield packages to begin earning ROI.</p>

    <div style="text-align: center; margin: 24px 0;">
      <a href="${getSiteUrl()}/dashboard/investments" class="btn">START AN INVESTMENT &rarr;</a>
    </div>
  `;

  return {
    subject: `Deposit Approved: $${amount.toFixed(2)} has been credited`,
    html: baseEmailHtml({
      title: "Deposit Approved",
      preheader: `Your deposit of $${amount.toFixed(2)} has been approved and credited.`,
      content,
    }),
  };
}

// 4. WITHDRAWAL REQUESTED EMAIL
export function getWithdrawalRequestedEmail(name: string, amount: number, method: string, destination: string) {
  const content = `
    <h1>Withdrawal Request Submitted</h1>
    <p>Hello ${name || "Investor"},</p>
    <p>Your withdrawal payout request has been registered and placed in the settlement queue.</p>

    <div class="stat-box">
      <div class="stat-label">REQUESTED AMOUNT</div>
      <div class="stat-value">$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
      <div class="stat-label" style="margin-top: 10px;">PAYOUT METHOD & DESTINATION</div>
      <div style="font-family: ui-monospace; font-size: 13px; color: #CBD5E1; margin-top: 4px; word-break: break-all;">${method} &bull; ${destination}</div>
    </div>

    <p>Our security desk verifies each payout to prevent unauthorized transfers. You will receive an update once the transaction is broadcast.</p>

    <div style="text-align: center; margin: 24px 0;">
      <a href="${getSiteUrl()}/dashboard/withdraw" class="btn">VIEW WITHDRAWAL STATUS</a>
    </div>
  `;

  return {
    subject: `Withdrawal Request: $${amount.toFixed(2)} [Processing]`,
    html: baseEmailHtml({
      title: "Withdrawal Request",
      preheader: `Withdrawal request for $${amount.toFixed(2)} submitted.`,
      content,
    }),
  };
}

// 5. WITHDRAWAL APPROVED EMAIL
export function getWithdrawalApprovedEmail(name: string, amount: number, method: string) {
  const content = `
    <h1>Withdrawal Processed & Dispatched</h1>
    <p>Hello ${name || "Investor"},</p>
    <p>Your withdrawal has been successfully verified and sent to your designated destination.</p>

    <div class="stat-box" style="border-left-color: #10B981;">
      <div class="stat-label">DISPATCHED AMOUNT</div>
      <div class="stat-value" style="color: #10B981;">$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
      <div class="stat-label" style="margin-top: 10px;">PAYOUT CHANNEL</div>
      <div style="font-family: ui-monospace; font-size: 13px; color: #CBD5E1; margin-top: 4px;">${method}</div>
    </div>

    <p>Please check your wallet or account. Depending on network congestion, confirmations may take a few moments.</p>

    <div style="text-align: center; margin: 24px 0;">
      <a href="${getSiteUrl()}/dashboard" class="btn">GO TO DASHBOARD</a>
    </div>
  `;

  return {
    subject: `Withdrawal Completed: $${amount.toFixed(2)} sent`,
    html: baseEmailHtml({
      title: "Withdrawal Completed",
      preheader: `Your withdrawal of $${amount.toFixed(2)} has been completed.`,
      content,
    }),
  };
}

// 6. DEPOSIT REJECTED EMAIL
export function getDepositRejectedEmail(name: string, amount: number, feedback: string) {
  const content = `
    <h1>Deposit Request Declined</h1>
    <p>Hello ${name || "Investor"},</p>
    <p>Your recent deposit request could not be verified by our settlement desk.</p>

    <div class="stat-box" style="border-left-color: #EF4444;">
      <div class="stat-label">ATTEMPTED AMOUNT</div>
      <div class="stat-value" style="color: #EF4444;">$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
      <div class="stat-label" style="margin-top: 10px;">REASON / FEEDBACK</div>
      <div style="font-family: ui-monospace; font-size: 13px; color: #CBD5E1; margin-top: 4px;">${feedback || "Invalid transaction hash, duplicate proof, or network confirmation failure."}</div>
    </div>

    <p>Please double-check your transaction hash or proof and submit a new deposit request, or contact support.</p>

    <div style="text-align: center; margin: 24px 0;">
      <a href="${getSiteUrl()}/dashboard/deposit" class="btn">GO TO DEPOSITS</a>
    </div>
  `;

  return {
    subject: `Deposit Update: Request for $${amount.toFixed(2)} Declined`,
    html: baseEmailHtml({
      title: "Deposit Declined",
      preheader: `Your deposit request for $${amount.toFixed(2)} was declined.`,
      content,
    }),
  };
}

// 7. WITHDRAWAL REJECTED EMAIL
export function getWithdrawalRejectedEmail(name: string, amount: number, feedback: string, targetWallet: string) {
  const content = `
    <h1>Withdrawal Request Declined & Funds Refunded</h1>
    <p>Hello ${name || "Investor"},</p>
    <p>Your withdrawal request could not be processed. The full amount has been refunded back to your ${targetWallet === "deposit_wallet" ? "Deposit Wallet" : "Interest Wallet"}.</p>

    <div class="stat-box" style="border-left-color: #F59E0B;">
      <div class="stat-label">REFUNDED AMOUNT</div>
      <div class="stat-value" style="color: #F59E0B;">$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
      <div class="stat-label" style="margin-top: 10px;">REASON / FEEDBACK</div>
      <div style="font-family: ui-monospace; font-size: 13px; color: #CBD5E1; margin-top: 4px;">${feedback || "Incorrect destination address or network requirement not met."}</div>
    </div>

    <p>Your funds are safe and available in your balance. You may submit a new request with updated payout details at any time.</p>

    <div style="text-align: center; margin: 24px 0;">
      <a href="${getSiteUrl()}/dashboard/withdraw" class="btn">VIEW WITHDRAWALS</a>
    </div>
  `;

  return {
    subject: `Withdrawal Update: Request for $${amount.toFixed(2)} Refunded`,
    html: baseEmailHtml({
      title: "Withdrawal Refunded",
      preheader: `Withdrawal request for $${amount.toFixed(2)} was declined and refunded.`,
      content,
    }),
  };
}

// 8. INVESTMENT STARTED EMAIL
export function getInvestmentStartedEmail(name: string, planName: string, amount: number, roiPercentage: number, totalPeriods: number) {
  const content = `
    <h1>Investment Package Activated!</h1>
    <p>Hello ${name || "Investor"},</p>
    <p>Congratulations! Your investment in the <strong>${planName}</strong> has been confirmed and deployed to our automated yield strategy.</p>

    <div class="stat-box" style="border-left-color: #E9B737;">
      <div class="stat-label">ALLOCATED PRINCIPAL</div>
      <div class="stat-value" style="color: #E9B737;">$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
      <div class="stat-label" style="margin-top: 10px;">PROJECTED RETURN</div>
      <div style="font-family: ui-monospace; font-size: 14px; color: #CBD5E1; margin-top: 4px;">${roiPercentage}% per period across ${totalPeriods} settlement intervals</div>
    </div>

    <p>Your earnings will automatically compound into your Interest Wallet on each settlement cycle.</p>

    <div style="text-align: center; margin: 24px 0;">
      <a href="${getSiteUrl()}/dashboard/investments" class="btn">MONITOR PERFORMANCE &rarr;</a>
    </div>
  `;

  return {
    subject: `Investment Confirmed: $${amount.toFixed(2)} in ${planName}`,
    html: baseEmailHtml({
      title: "Investment Activated",
      preheader: `Your investment of $${amount.toFixed(2)} in ${planName} is active.`,
      content,
    }),
  };
}

// 9. KYC STATUS EMAIL
export function getKycStatusEmail(name: string, status: "approved" | "rejected", feedback?: string) {
  const isApproved = status === "approved";
  const content = `
    <h1>KYC Identity Verification ${isApproved ? "Approved" : "Requires Attention"}</h1>
    <p>Hello ${name || "Investor"},</p>
    <p>${isApproved ? "Your identity documents have been verified and approved. Your account now has full verified investor status." : "Your identity verification could not be approved based on the submitted documents."}</p>

    <div class="stat-box" style="border-left-color: ${isApproved ? "#10B981" : "#EF4444"};">
      <div class="stat-label">VERIFICATION STATUS</div>
      <div class="stat-value" style="color: ${isApproved ? "#10B981" : "#EF4444"}; font-size: 16px;">${isApproved ? "VERIFIED & APPROVED" : "RESUBMISSION REQUIRED"}</div>
      ${feedback ? `
      <div class="stat-label" style="margin-top: 10px;">FEEDBACK</div>
      <div style="font-family: ui-monospace; font-size: 13px; color: #CBD5E1; margin-top: 4px;">${feedback}</div>
      ` : ""}
    </div>

    <div style="text-align: center; margin: 24px 0;">
      <a href="${getSiteUrl()}/dashboard/kyc" class="btn">${isApproved ? "VIEW ACCOUNT" : "UPDATE DOCUMENTS"}</a>
    </div>
  `;

  return {
    subject: `Identity Verification (KYC): ${isApproved ? "Approved" : "Action Required"}`,
    html: baseEmailHtml({
      title: "KYC Status",
      preheader: `Your KYC verification is ${status}.`,
      content,
    }),
  };
}

// 10. BROADCAST & CUSTOM EMAIL
export function getBroadcastEmailTemplate({
  subject,
  message,
  name,
  ctaText,
  ctaUrl,
}: {
  subject: string;
  message: string;
  name?: string;
  ctaText?: string;
  ctaUrl?: string;
}) {
  const formattedBody = message.includes("<p>") || message.includes("<br")
    ? message
    : message
        .split("\n\n")
        .map((p) => `<p>${p.replace(/\n/g, "<br/>")}</p>`)
        .join("");

  // Check if message already begins with an opening greeting (e.g. Hello, Dear, Hi)
  const cleanTrimmed = message.replace(/<[^>]*>/g, "").trim().toLowerCase();
  const alreadyHasGreeting =
    cleanTrimmed.startsWith("hello") ||
    cleanTrimmed.startsWith("dear") ||
    cleanTrimmed.startsWith("hi ") ||
    cleanTrimmed.startsWith("good day") ||
    cleanTrimmed.startsWith("good morning") ||
    cleanTrimmed.startsWith("greetings");

  const greetingHtml = alreadyHasGreeting
    ? ""
    : `<p>Hello ${name || "Valued Investor"},</p>`;

  const content = `
    <h1>${subject}</h1>
    ${greetingHtml}
    <div style="font-size: 15px; line-height: 1.6; color: #CBD5E1; margin: 18px 0;">
      ${formattedBody}
    </div>
    ${
      ctaText && ctaUrl
        ? `
    <div style="text-align: center; margin: 28px 0;">
      <a href="${ctaUrl}" class="btn">${ctaText} &rarr;</a>
    </div>
    `
        : ""
    }
    <div style="margin-top: 32px; padding-top: 16px; border-top: 1px solid #232742; font-size: 11px; color: #64748B;">
      This official communication was transmitted by YouHodler Institutional Portal. If you have questions regarding your account or portfolio, please reach out to <a href="mailto:support@youhodler.top" style="color: #E9B737; text-decoration: none;">support@youhodler.top</a>.
    </div>
  `;

  const cleanPreheader = message
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);

  return {
    subject,
    html: baseEmailHtml({
      title: subject,
      preheader: cleanPreheader || "Official update from YouHodler",
      content,
    }),
  };
}

// 11. PASSWORD RESET EMAIL
export function getPasswordResetEmail({
  name,
  email,
  resetUrl,
  expiresInMinutes = 60,
}: {
  name?: string;
  email: string;
  resetUrl: string;
  expiresInMinutes?: number;
}) {
  const content = `
    <h1>Password Reset Authorization</h1>
    <p>Hello ${name || "Investor"},</p>
    <p>We received an official request to reset the login credentials associated with your YouHodler institutional account.</p>

    <div class="stat-box" style="border-left-color: #E9B737;">
      <div class="stat-label">ACCOUNT IDENTIFIER</div>
      <div class="stat-value" style="font-size: 15px;">${email}</div>
      <div class="stat-label" style="margin-top: 10px;">AUTHORIZATION WINDOW</div>
      <div style="font-family: ui-monospace; font-size: 13px; color: #CBD5E1; margin-top: 4px;">Valid for ${expiresInMinutes} minutes</div>
    </div>

    <p>To establish a new master password for your account, please click the secure authorization link below:</p>

    <div style="text-align: center; margin: 28px 0;">
      <a href="${resetUrl}" class="btn">RESET YOUR PASSWORD &rarr;</a>
    </div>

    <p style="font-size: 12px; color: #94A3B8; word-break: break-all;">
      If the button above does not work, copy and paste this secure link directly into your browser:<br/>
      <a href="${resetUrl}" style="color: #E9B737; text-decoration: underline;">${resetUrl}</a>
    </p>

    <div style="margin-top: 28px; padding: 14px 18px; background: rgba(239, 68, 68, 0.08); border: 1px solid rgba(239, 68, 68, 0.2); border-radius: 8px;">
      <p style="font-size: 12px; color: #F87171; margin: 0; line-height: 1.5;">
        <strong>SECURITY NOTICE:</strong> If you did not initiate this password reset request, no action is required and your account remains secure. However, we recommend reviewing your account security or contacting our security desk at <a href="mailto:support@youhodler.top" style="color: #FCA5A5;">support@youhodler.top</a>.
      </p>
    </div>
  `;

  return {
    subject: "Security: Password Reset Authorization — YouHodler",
    html: baseEmailHtml({
      title: "Password Reset Authorization",
      preheader: "Reset the master password for your YouHodler account.",
      content,
    }),
  };
}

// 12. PASSWORD CHANGED SECURITY ALERT
export function getPasswordChangedNotificationEmail({
  name,
  email,
}: {
  name?: string;
  email: string;
}) {
  const content = `
    <h1>Security Alert: Master Password Updated</h1>
    <p>Hello ${name || "Investor"},</p>
    <p>This is an automated confirmation that the master password for your YouHodler institutional account (<strong>${email}</strong>) has been successfully changed.</p>

    <div class="stat-box" style="border-left-color: #10B981;">
      <div class="stat-label">EVENT TYPE</div>
      <div class="stat-value" style="font-size: 16px; color: #10B981;">PASSWORD SUCCESSFULLY UPDATED</div>
      <div class="stat-label" style="margin-top: 10px;">TIMESTAMP</div>
      <div style="font-family: ui-monospace; font-size: 13px; color: #CBD5E1; margin-top: 4px;">${new Date().toUTCString()}</div>
    </div>

    <p>You can now sign in using your newly configured password. Any active temporary recovery sessions have been revoked.</p>

    <div style="text-align: center; margin: 28px 0;">
      <a href="${getSiteUrl()}/login" class="btn">SIGN IN TO YOUR PORTFOLIO &rarr;</a>
    </div>

    <div style="margin-top: 28px; padding: 14px 18px; background: rgba(239, 68, 68, 0.08); border: 1px solid rgba(239, 68, 68, 0.2); border-radius: 8px;">
      <p style="font-size: 12px; color: #F87171; margin: 0; line-height: 1.5;">
        <strong>URGENT NOTICE:</strong> If you did NOT authorize this change, your account may be compromised. Please immediately reset your password and reach out to our security desk at <a href="mailto:support@youhodler.top" style="color: #FCA5A5;">support@youhodler.top</a>.
      </p>
    </div>
  `;

  return {
    subject: "Security Alert: Password Updated — YouHodler",
    html: baseEmailHtml({
      title: "Password Updated",
      preheader: "Your YouHodler account password has been successfully changed.",
      content,
    }),
  };
}

// 13. RESEND VERIFICATION EMAIL
export function getResendVerificationEmail({
  name,
  email,
  verifyUrl,
}: {
  name?: string;
  email: string;
  verifyUrl: string;
}) {
  const content = `
    <h1>Confirm Your Institutional Account</h1>
    <p>Hello ${name || "Investor"},</p>
    <p>You requested a new verification link for your YouHodler account (<strong>${email}</strong>).</p>

    <p>Please confirm your email address by clicking the secure button below to activate your account and start managing your portfolio:</p>

    <div style="text-align: center; margin: 28px 0;">
      <a href="${verifyUrl}" class="btn">VERIFY ACCOUNT &rarr;</a>
    </div>

    <p style="font-size: 12px; color: #94A3B8; word-break: break-all;">
      If the button does not work, copy and paste this link into your browser:<br/>
      <a href="${verifyUrl}" style="color: #E9B737; text-decoration: underline;">${verifyUrl}</a>
    </p>

    <p style="font-size: 12px; color: #64748B;">If you did not request this email, please disregard it.</p>
  `;

  return {
    subject: "Verify Your YouHodler Account",
    html: baseEmailHtml({
      title: "Verify Your Account",
      preheader: "Confirm your email address for YouHodler.",
      content,
    }),
  };
}

// 14. ADMIN ASSISTED PASSWORD RESET
export function getAdminAssistedPasswordResetEmail({
  name,
  email,
  newPassword,
  adminNote,
  loginUrl,
}: {
  name?: string;
  email: string;
  newPassword?: string;
  adminNote?: string;
  loginUrl?: string;
}) {
  const targetLoginUrl = loginUrl || `${getSiteUrl()}/login`;
  const passwordSection = newPassword
    ? `
      <div style="margin: 20px 0; padding: 16px 20px; background: rgba(30, 41, 59, 0.7); border: 1px solid #334155; border-radius: 8px;">
        <div style="font-size: 11px; font-weight: 700; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 6px;">
          Temporary / New Password
        </div>
        <div style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 18px; font-weight: 700; color: #F1F5F9; letter-spacing: 0.1em; background: #0F172A; padding: 10px 14px; border-radius: 6px; border: 1px dashed #475569; word-break: break-all;">
          ${newPassword}
        </div>
        <p style="font-size: 12px; color: #E2E8F0; margin-top: 10px; margin-bottom: 0;">
          ⚠️ <strong>Security Recommendation:</strong> Sign in with this password and immediately change it to a permanent password of your choice in your profile settings.
        </p>
      </div>
    `
    : "";

  const noteSection = adminNote
    ? `
      <div style="margin: 16px 0; padding: 12px 16px; background: rgba(99, 102, 241, 0.08); border-left: 3px solid #6366F1; border-radius: 4px;">
        <div style="font-size: 11px; font-weight: 700; color: #818CF8; text-transform: uppercase; margin-bottom: 4px;">
          Note from Administration
        </div>
        <p style="font-size: 13px; color: #CBD5E1; margin: 0; line-height: 1.5;">
          ${adminNote}
        </p>
      </div>
    `
    : "";

  const content = `
    <h1>Password Updated by Support</h1>
    <p>Hello ${name || "Investor"},</p>
    <p>At your request or following an account assistance ticket, our administration desk has updated the password for your YouHodler account (<strong>${email}</strong>).</p>

    ${passwordSection}
    ${noteSection}

    <div style="text-align: center; margin: 28px 0;">
      <a href="${targetLoginUrl}" class="btn">SIGN IN TO YOUR PORTFOLIO &rarr;</a>
    </div>

    <div style="margin-top: 28px; padding: 14px 18px; background: rgba(239, 68, 68, 0.08); border: 1px solid rgba(239, 68, 68, 0.2); border-radius: 8px;">
      <p style="font-size: 12px; color: #F87171; margin: 0; line-height: 1.5;">
        <strong>SECURITY NOTICE:</strong> If you did NOT request assistance from YouHodler support regarding your account credentials, please contact our security team immediately at <a href="mailto:support@youhodler.top" style="color: #FCA5A5;">support@youhodler.top</a>.
      </p>
    </div>
  `;

  return {
    subject: "Account Security: Password Updated by Administration — YouHodler",
    html: baseEmailHtml({
      title: "Password Updated by Support",
      preheader: "Your YouHodler account password has been updated by administration.",
      content,
    }),
  };
}




