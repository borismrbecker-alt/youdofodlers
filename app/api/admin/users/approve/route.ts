import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { sendEmail } from "@/lib/email/resend";
import { getAccountApprovedEmail } from "@/lib/email/templates";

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

    const adminSupabase = getAdminSupabase();

    // Verify caller is admin
    let isAdmin =
      user.user_metadata?.role === "admin" ||
      user.app_metadata?.role === "admin";

    if (!isAdmin) {
      const { data: ownProfile } = await userClient
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();
      if (ownProfile?.role === "admin") isAdmin = true;
    }

    if (!isAdmin && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const { data: profile } = await adminSupabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();
      if (profile?.role === "admin") isAdmin = true;
    }

    if (!isAdmin) {
      return NextResponse.json({ success: false, error: "Forbidden: Admin access required." }, { status: 403 });
    }

    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Server configuration error: SUPABASE_SERVICE_ROLE_KEY is not set. Add your Supabase Secret Key (sb_secret_...) in Render Environment Variables.",
        },
        { status: 500 }
      );
    }

    const { targetUserId, action } = await req.json();

    if (!targetUserId) {
      return NextResponse.json({ success: false, error: "Missing targetUserId" }, { status: 400 });
    }

    // 1. Fetch target user
    const { data: targetUser, error: fetchErr } = await adminSupabase
      .from("profiles")
      .select("id, email, full_name, status")
      .eq("id", targetUserId)
      .single();

    if (fetchErr || !targetUser) {
      return NextResponse.json({ success: false, error: "User profile not found" }, { status: 404 });
    }

    if (action === "reject") {
      // Reject user
      await adminSupabase
        .from("profiles")
        .update({
          status: "rejected",
          updated_at: new Date().toISOString(),
        })
        .eq("id", targetUserId);

      return NextResponse.json({ success: true, message: "User account rejected." });
    }

    // Default: Approve user
    const { error: updateErr } = await adminSupabase
      .from("profiles")
      .update({
        status: "active",
        updated_at: new Date().toISOString(),
      })
      .eq("id", targetUserId);

    if (updateErr) {
      return NextResponse.json({ success: false, error: updateErr.message }, { status: 500 });
    }

    // 2. Dispatch the Account Approved email
    let emailDispatched = false;
    if (targetUser.email) {
      try {
        const emailPayload = getAccountApprovedEmail(targetUser.full_name || "Investor", targetUser.email);
        await sendEmail({
          to: targetUser.email,
          subject: emailPayload.subject,
          html: emailPayload.html,
        });
        emailDispatched = true;
        console.log(`[Activation] Account approved email sent to ${targetUser.email}`);
      } catch (e) {
        console.warn("Failed to dispatch account approved email:", e);
      }
    }

    return NextResponse.json({
      success: true,
      message: `User ${targetUser.email} approved and activated!`,
      emailDispatched,
    });
  } catch (err: any) {
    console.error("User approve route error:", err);
    return NextResponse.json({ success: false, error: err?.message || "Internal server error" }, { status: 500 });
  }
}
