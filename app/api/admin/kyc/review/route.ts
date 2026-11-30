import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

    const userClient = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
      },
    });

    const {
      data: { user },
    } = await userClient.auth.getUser();

    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { reqId, status, feedback } = await req.json();

    if (!reqId || !status || !["approved", "rejected"].includes(status)) {
      return NextResponse.json(
        { success: false, error: "Invalid request payload. Must specify reqId and status ('approved' or 'rejected')." },
        { status: 400 }
      );
    }

    const adminSupabase = getAdminSupabase();

    // Verify admin role
    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden: Admin access required." }, { status: 403 });
    }

    // 1. Fetch KYC request
    const { data: targetReq, error: fetchErr } = await adminSupabase
      .from("kyc_requests")
      .select("*, profiles(email, full_name)")
      .eq("id", reqId)
      .single();

    if (fetchErr || !targetReq) {
      return NextResponse.json({ success: false, error: "KYC request not found." }, { status: 404 });
    }

    const reviewFeedback =
      feedback ||
      (status === "approved"
        ? "Identity document verified and approved."
        : "Document unreadable, expired, or invalid copy.");

    // 2. Update KYC request
    const { error: updateErr } = await adminSupabase
      .from("kyc_requests")
      .update({
        status,
        admin_feedback: reviewFeedback,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", reqId);

    if (updateErr) {
      return NextResponse.json({ success: false, error: updateErr.message }, { status: 500 });
    }

    // 3. Update User Profile
    if (targetReq.user_id) {
      await adminSupabase
        .from("profiles")
        .update({
          is_kyc_verified: status === "approved",
          kyc_status: status,
        })
        .eq("id", targetReq.user_id);
    }

    // 4. Send Email Notification
    if (targetReq.profiles?.email) {
      fetch(`${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/api/email/notification`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "kyc_status",
          to: targetReq.profiles.email,
          name: targetReq.profiles.full_name || "Investor",
          status,
          feedback: reviewFeedback,
        }),
      }).catch((e) => console.warn("KYC notification email dispatch error:", e));
    }

    return NextResponse.json({
      success: true,
      message: status === "approved" ? "KYC verification approved successfully." : "KYC request rejected.",
    });
  } catch (err: any) {
    console.error("KYC review route error:", err);
    return NextResponse.json({ success: false, error: err?.message || "Internal server error" }, { status: 500 });
  }
}
