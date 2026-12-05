import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/email/resend";
import { getAccountPendingApprovalEmail } from "@/lib/email/templates";

export async function POST(req: Request) {
  try {
    const { userId, email, fullName } = await req.json();

    if (!userId || !email) {
      return NextResponse.json({ success: false, error: "Missing userId or email" }, { status: 400 });
    }

    const adminSupabase = getAdminSupabase();

    // 1. Update the profile status to pending_approval
    const { error: updateErr } = await adminSupabase
      .from("profiles")
      .update({
        status: "pending_approval",
      })
      .eq("id", userId);

    if (updateErr) {
      console.warn("Could not set pending_approval status directly:", updateErr.message);
    }

    // 2. Dispatch the Registration Pending email to the user
    try {
      const emailPayload = getAccountPendingApprovalEmail(fullName || "Investor", email);
      await sendEmail({
        to: email,
        subject: emailPayload.subject,
        html: emailPayload.html,
      });
      console.log(`[Registration] Pending approval email dispatched to ${email}`);
    } catch (e) {
      console.warn("Failed to dispatch pending approval email:", e);
    }

    // 3. Dispatch an alert to admin
    try {
      const adminAlertEmail =
        process.env.ADMIN_EMAIL || process.env.SMTP_USER || "support@youhodler.top";
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://youhodler.top";

      await sendEmail({
        to: adminAlertEmail,
        subject: `[Admin Alert] New Investor Registered Awaiting Activation: ${email}`,
        html: `
          <h2>New Registration Awaiting Review</h2>
          <p>A new investor has registered on <strong>YouHodler</strong> and is waiting for account activation.</p>
          <ul>
            <li><strong>Name:</strong> ${fullName || "Not provided"}</li>
            <li><strong>Email:</strong> ${email}</li>
            <li><strong>User ID:</strong> ${userId}</li>
            <li><strong>Timestamp:</strong> ${new Date().toISOString()}</li>
          </ul>
          <p><a href="${siteUrl}/admin/users" style="display: inline-block; padding: 10px 20px; background: #2563EB; color: #fff; text-decoration: none; border-radius: 8px; font-weight: bold;">Review and Activate User &rarr;</a></p>
        `,
      });
    } catch (e) {
      console.warn("Failed to dispatch admin registration notification:", e);
    }

    return NextResponse.json({ success: true, message: "User status set to pending_approval and notifications dispatched." });
  } catch (err: any) {
    console.error("register-pending route error:", err);
    return NextResponse.json({ success: false, error: err?.message || "Internal server error" }, { status: 500 });
  }
}
