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

    const hasServiceKey = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
    const clientToUse = hasServiceKey ? adminSupabase : userClient;

    // 1. Fetch existing profiles
    let { data: profiles, error } = await clientToUse
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json(
        { success: false, error: `Failed to query profiles: ${error.message}` },
        { status: 500 }
      );
    }

    // 2. Self-heal: sync any auth.users missing from public.profiles (e.g. users created before schema.sql ran)
    if (hasServiceKey) {
      try {
        const { data: authList, error: authListErr } = await adminSupabase.auth.admin.listUsers({
          page: 1,
          perPage: 1000,
        });

        if (!authListErr && authList?.users?.length) {
          const existingIds = new Set((profiles || []).map((p: any) => p.id));
          const missingUsers = authList.users.filter((u) => !existingIds.has(u.id) && u.email);

          if (missingUsers.length > 0) {
            for (const u of missingUsers) {
              const email = u.email || "";
              const basePrefix = (
                (u.user_metadata?.username as string) ||
                email.split("@")[0] ||
                "user"
              )
                .toLowerCase()
                .replace(/[^a-z0-9_]/g, "");
              const safeUsername = `${basePrefix || "user"}_${u.id.slice(0, 6)}`;
              const role =
                u.user_metadata?.role === "admin" || u.app_metadata?.role === "admin"
                  ? "admin"
                  : "user";
              const status =
                role === "admin"
                  ? "active"
                  : (u.user_metadata?.status as string) || "active";

              await adminSupabase.from("profiles").upsert(
                {
                  id: u.id,
                  email,
                  full_name: (u.user_metadata?.full_name as string) || basePrefix || "Investor",
                  username: safeUsername,
                  referral_code: safeUsername,
                  role,
                  status,
                  deposit_wallet: 0,
                  interest_wallet: 0,
                  created_at: u.created_at || new Date().toISOString(),
                  updated_at: new Date().toISOString(),
                },
                { onConflict: "id" }
              );
            }

            // Re-fetch profiles after backfill
            const refreshed = await adminSupabase
              .from("profiles")
              .select("*")
              .order("created_at", { ascending: false });
            if (!refreshed.error && refreshed.data) {
              profiles = refreshed.data;
            }
          }
        }
      } catch (syncErr) {
        console.warn("Auth-to-profiles sync warning:", syncErr);
      }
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
