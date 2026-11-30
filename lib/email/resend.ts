import { Resend } from "resend";

const resendApiKey = process.env.RESEND_API_KEY;
export const resend = resendApiKey ? new Resend(resendApiKey) : null;

export const DEFAULT_FROM_EMAIL =
  process.env.EMAIL_FROM || "YouHodler <support@youhodler.top>";

export interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
}

export async function sendEmail({
  to,
  subject,
  html,
  text,
  from = DEFAULT_FROM_EMAIL,
}: SendEmailOptions) {
  if (!resend) {
    console.warn("[Resend] RESEND_API_KEY is not configured. Email not sent:", {
      to,
      subject,
    });
    return { success: false, error: "RESEND_API_KEY not configured" };
  }

  try {
    const toArray = Array.isArray(to) ? to : [to];
    
    // Direct robust REST call to Resend API
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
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
    return { success: true, data };
  } catch (err: any) {
    console.error("[Resend] Unexpected exception while sending email:", err);
    return { success: false, error: err?.message || "Internal email error" };
  }
}
