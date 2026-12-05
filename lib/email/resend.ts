import { Resend } from "resend";
import nodemailer from "nodemailer";

const resendApiKey = process.env.RESEND_API_KEY;
export const resend = resendApiKey ? new Resend(resendApiKey) : null;

export const DEFAULT_FROM_EMAIL =
  process.env.EMAIL_FROM ||
  (process.env.SMTP_USER ? `YouHodler <${process.env.SMTP_USER}>` : "YouHodler <support@youhodler.top>");

export interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
}

function getSmtpTransporter() {
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.replace(/\s+/g, "").trim();

  if (!smtpUser || !smtpPass) {
    return null;
  }

  const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465;

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });
}

export async function sendEmail({
  to,
  subject,
  html,
  text,
  from,
}: SendEmailOptions) {
  const toArray = Array.isArray(to) ? to : [to];

  // 1. Primary: Gmail / Custom SMTP (works without a custom domain name!)
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpTransporter = getSmtpTransporter();
  if (smtpTransporter && smtpUser) {
    try {
      const smtpFrom =
        from ||
        (process.env.EMAIL_FROM && process.env.EMAIL_FROM.includes(smtpUser)
          ? process.env.EMAIL_FROM
          : `YouHodler <${smtpUser}>`);

      const info = await smtpTransporter.sendMail({
        from: smtpFrom,
        to: toArray.join(", "),
        subject,
        html,
        text,
      });

      console.log("[SMTP] Email delivered successfully:", info.messageId);
      return { success: true, provider: "smtp", data: { id: info.messageId } };
    } catch (err: any) {
      console.error("[SMTP] Error sending email:", err);
      // If Resend is not configured, return the SMTP error directly
      if (!resendApiKey) {
        return { success: false, error: err?.message || "Failed to send email via SMTP" };
      }
      console.warn("[SMTP] Falling back to Resend...");
    }
  }

  // 2. Fallback: Resend API (requires verified custom domain for external recipients)
  if (!resendApiKey) {
    console.warn("[Email] Neither SMTP_USER/SMTP_PASS nor RESEND_API_KEY is configured. Email not sent:", {
      to: toArray,
      subject,
    });
    return {
      success: false,
      error: "Email not configured: set SMTP_USER + SMTP_PASS (Gmail App Password) or RESEND_API_KEY.",
    };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: from || DEFAULT_FROM_EMAIL,
        to: toArray,
        subject,
        html,
        text,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("[Resend] API Error:", data);
      return { success: false, error: data?.message || "Failed to send email via Resend" };
    }

    console.log("[Resend] Email delivered successfully:", data?.id);
    return { success: true, provider: "resend", data };
  } catch (err: any) {
    console.error("[Resend] Unexpected exception while sending email:", err);
    return { success: false, error: err?.message || "Internal email error" };
  }
}
