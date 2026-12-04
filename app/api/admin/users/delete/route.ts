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
      data: { user: adminAuthUser },
    } = await userClient.auth.getUser();

    if (!adminAuthUser) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const adminSupabase = getAdminSupabase();

    // Verify caller is admin
    let isAdmin =
      adminAuthUser.user_metadata?.role === "admin" ||
      adminAuthUser.app_metadata?.role === "admin";

    if (!isAdmin) {
      const { data: ownProfile } = await userClient
        .from("profiles")
        .select("role")
        .eq("id", adminAuthUser.id)
        .maybeSingle();
      if (ownProfile?.role === "admin") isAdmin = true;
    }

    if (!isAdmin && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const { data: adminProfile } = await adminSupabase
        .from("profiles")
        .select("role")
        .eq("id", adminAuthUser.id)
        .maybeSingle();
      if (adminProfile?.role === "admin") isAdmin = true;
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

    const { targetUserId } = await req.json();

    if (!targetUserId) {
      return NextResponse.json({ success: false, error: "Missing targetUserId" }, { status: 400 });
    }

    // Safety check: Cannot delete own admin account
    if (targetUserId === adminAuthUser.id) {
      return NextResponse.json({ success: false, error: "Security restriction: You cannot delete your own admin account." }, { status: 400 });
    }

    // Fetch user details for logging
    const { data: targetProfile } = await adminSupabase
      .from("profiles")
      .select("id, email, full_name, username")
      .eq("id", targetUserId)
      .single();

    const userLabel = targetProfile?.email || targetProfile?.username || targetUserId;

    // 1. Clean up child records to ensure no foreign key blocks
    try {
      await adminSupabase.from("notifications").delete().eq("user_id", targetUserId);
    } catch (e) {
      console.warn("Error deleting notifications:", e);
    }

    try {
      await adminSupabase.from("transactions").delete().eq("user_id", targetUserId);
    } catch (e) {
      console.warn("Error deleting transactions:", e);
    }

    try {
      await adminSupabase.from("user_investments").delete().eq("user_id", targetUserId);
    } catch (e) {
      console.warn("Error deleting user_investments:", e);
    }

    try {
      await adminSupabase.from("withdrawals").delete().eq("user_id", targetUserId);
    } catch (e) {
      console.warn("Error deleting withdrawals:", e);
    }

    try {
      await adminSupabase.from("deposits").delete().eq("user_id", targetUserId);
    } catch (e) {
      console.warn("Error deleting deposits:", e);
    }

    try {
      await adminSupabase.from("kyc_requests").delete().eq("user_id", targetUserId);
    } catch (e) {
      console.warn("Error deleting kyc_requests:", e);
    }

    // Clean referral references
    try {
      await adminSupabase.from("referral_commissions").delete().eq("referrer_id", targetUserId);
      await adminSupabase.from("referral_commissions").delete().eq("referee_id", targetUserId);
    } catch {}

    try {
      await adminSupabase.from("referrals").delete().eq("referrer_id", targetUserId);
      await adminSupabase.from("referrals").delete().eq("referee_id", targetUserId);
    } catch {}

    try {
      await adminSupabase.from("profiles").update({ referred_by: null }).eq("referred_by", targetUserId);
    } catch {}

    // 2. Delete profile
    const { error: profileDeleteErr } = await adminSupabase
      .from("profiles")
      .delete()
      .eq("id", targetUserId);

    if (profileDeleteErr) {
      console.error("Error deleting from profiles:", profileDeleteErr);
      return NextResponse.json({ success: false, error: `Failed to delete profile: ${profileDeleteErr.message}` }, { status: 500 });
    }

    // 3. Delete from Supabase Auth
    const { error: authDeleteErr } = await adminSupabase.auth.admin.deleteUser(targetUserId);
    if (authDeleteErr) {
      console.warn("Error deleting from auth.users (profile was deleted):", authDeleteErr);
    }

    return NextResponse.json({
      success: true,
      message: `Account for ${userLabel} has been permanently deleted from the system.`,
    });
  } catch (err: any) {
    console.error("Admin user delete error:", err);
    return NextResponse.json({ success: false, error: err?.message || "Internal server error" }, { status: 500 });
  }
}
