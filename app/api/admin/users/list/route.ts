import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

export async function GET() {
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
      data: { user: authUser },
    } = await userClient.auth.getUser();

    if (!authUser) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const adminSupabase = getAdminSupabase();

    // Verify caller has admin privileges
    let isAdmin =
      authUser.user_metadata?.role === "admin" ||
      authUser.app_metadata?.role === "admin";

    if (!isAdmin) {
      const { data: ownProfile } = await userClient
        .from("profiles")
        .select("role")
        .eq("id", authUser.id)
        .maybeSingle();
      if (ownProfile?.role === "admin") isAdmin = true;
    }

    if (!isAdmin && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const { data: adminProfile } = await adminSupabase
        .from("profiles")
        .select("role")
        .eq("id", authUser.id)
        .maybeSingle();
      if (adminProfile?.role === "admin") isAdmin = true;
    }

    if (!isAdmin) {
      return NextResponse.json({ success: false, error: "Forbidden: Admin access required." }, { status: 403 });
    }

    // Fetch all user profiles using elevated service-role client (bypasses RLS)
    const clientToUse = process.env.SUPABASE_SERVICE_ROLE_KEY ? adminSupabase : userClient;
    const { data: profiles, error } = await clientToUse
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json(
      { success: true, users: profiles || [] },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err: any) {
    console.error("Admin list users error:", err);
    return NextResponse.json({ success: false, error: err?.message || "Internal server error" }, { status: 500 });
  }
}
