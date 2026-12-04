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

    // Verify caller has admin privileges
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

    const { targetUserId, action } = await req.json();

    if (!targetUserId) {
      return NextResponse.json({ success: false, error: "Missing targetUserId" }, { status: 400 });
    }

    if (targetUserId === adminAuthUser.id) {
      return NextResponse.json({ success: false, error: "You cannot freeze your own admin account." }, { status: 400 });
    }

    // Fetch target user profile
    const { data: targetProfile, error: fetchErr } = await adminSupabase
      .from("profiles")
      .select("id, email, full_name, status")
      .eq("id", targetUserId)
      .single();

    if (fetchErr || !targetProfile) {
      return NextResponse.json({ success: false, error: "Target user not found" }, { status: 404 });
    }

    const currentStatus = targetProfile.status || "active";
    let newStatus = "banned";

    if (action === "freeze") {
      newStatus = "banned";
    } else if (action === "unfreeze") {
      newStatus = "active";
    } else {
      // Toggle
      newStatus = currentStatus === "banned" || currentStatus === "frozen" ? "active" : "banned";
    }

    const { error: updateErr } = await adminSupabase
      .from("profiles")
      .update({
        status: newStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", targetUserId);

    if (updateErr) {
      return NextResponse.json({ success: false, error: updateErr.message }, { status: 500 });
    }

    // Optional notification
    try {
      await adminSupabase.from("notifications").insert({
        user_id: targetUserId,
        title: newStatus === "banned" ? "Account Access Frozen" : "Account Access Restored",
        message:
          newStatus === "banned"
            ? "Your account has been temporarily frozen by administration. Please contact support@youhodler.top for assistance."
            : "Your account has been reactivated. You now have full access to your portfolio.",
        is_read: false,
      });
    } catch {
      // Notification is non-fatal
    }

    const isFrozen = newStatus === "banned" || newStatus === "frozen";

    return NextResponse.json({
      success: true,
      status: newStatus,
      isFrozen,
      message: isFrozen
        ? `Account for ${targetProfile.email} has been frozen.`
        : `Account for ${targetProfile.email} has been unfrozen and active.`,
    });
  } catch (err: any) {
    console.error("Admin user freeze error:", err);
    return NextResponse.json({ success: false, error: err?.message || "Internal server error" }, { status: 500 });
  }
}
