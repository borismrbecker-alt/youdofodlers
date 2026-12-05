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
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });
}

function parseFromHeader(rawFrom: string): { name: string; email: string } {
  const match = rawFrom.match(/^(.*)<([^>]+)>$/);
  if (match) {
    return {
      name: match[1].trim().replace(/^"|"$/g, "") || "YouHodler",
      email: match[2].trim(),
    };
  }
  return { name: "YouHodler", email: rawFrom.trim() };
}

export async function sendEmail({
  to,
  subject,
  html,
  text,
  from,
}: SendEmailOptions) {
  const toArray = Array.isArray(to) ? to : [to];
  const errors: string[] = [];

  // 1. HTTPS Provider: Google Apps Script Webhook Relay (Free, works on Render Free Tier, sends from your Gmail)
  const webhookUrl = process.env.EMAIL_WEBHOOK_URL?.trim();
  if (webhookUrl) {
    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          secret: process.env.EMAIL_WEBHOOK_SECRET || "",
          to: toArray.join(", "),
          subject,
          html,
          name: "YouHodler",
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (response.ok && data?.success !== false) {
        console.log("[Email Webhook] Delivered successfully");
        return { success: true, provider: "webhook", data };
      }
      errors.push(`Webhook: ${data?.error || `HTTP ${response.status}`}`);
    } catch (err: any) {
      errors.push(`Webhook: ${err?.message || "request failed"}`);
    }
  }

  // 2. HTTPS Provider: Brevo API (Free 300/day, works on Render Free Tier, no domain required — verify your Gmail)
  const brevoApiKey = process.env.BREVO_API_KEY?.trim();
  if (brevoApiKey) {
    try {
      const sender = parseFromHeader(
        from ||
          process.env.EMAIL_FROM ||
          (process.env.SMTP_USER ? `YouHodler <${process.env.SMTP_USER}>` : "YouHodler <Caarthur05@gmail.com>")
      );

      const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": brevoApiKey,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          sender,
          to: toArray.map((email) => ({ email })),
          subject,
          htmlContent: html,
          textContent: text,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        console.log("[Brevo] Email delivered successfully:", data?.messageId);
        return { success: true, provider: "brevo", data };
      }
      errors.push(`Brevo: ${data?.message || `HTTP ${response.status}`}`);
    } catch (err: any) {
      errors.push(`Brevo: ${err?.message || "request failed"}`);
    }
  }

  // 3. SMTP Provider: Gmail / Custom SMTP (works locally & on paid hosts; Render Free Tier blocks ports 25/465/587)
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
      console.error("[SMTP] Error sending email:", err?.message || err);
      errors.push(`SMTP: ${err?.message || "connection failed"}`);
    }
  }

  // 4. HTTPS Provider: Resend API (works on Render Free Tier with a verified domain)
  if (resendApiKey) {
    try {
      const resendFrom =
        from ||
        (process.env.RESEND_FROM ||
          (process.env.EMAIL_FROM && !process.env.EMAIL_FROM.toLowerCase().includes("@gmail.com")
            ? process.env.EMAIL_FROM
            : "YouHodler <support@youhodler.top>"));

      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: resendFrom,
          to: toArray,
          subject,
          html,
          text,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        console.log("[Resend] Email delivered successfully:", data?.id);
        return { success: true, provider: "resend", data };
      }
      console.error("[Resend] API Error:", data);
      errors.push(`Resend: ${data?.message || "Failed to send via Resend"}`);
    } catch (err: any) {
      console.error("[Resend] Unexpected exception:", err);
      errors.push(`Resend: ${err?.message || "request failed"}`);
    }
  }

  return {
    success: false,
    error:
      errors.length > 0
        ? errors.join(" | ")
        : "No email provider configured (set EMAIL_WEBHOOK_URL, BREVO_API_KEY, RESEND_API_KEY, or SMTP_USER/SMTP_PASS).",
  };
}
