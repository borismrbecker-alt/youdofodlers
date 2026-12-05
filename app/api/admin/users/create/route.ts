import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { sendEmail } from "@/lib/email/resend";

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

    // Verify caller has admin privileges (check JWT metadata first, then session-scoped profile, then admin client)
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

    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const fullName = String(body.fullName || "").trim();
    const phone = String(body.phone || "").trim();
    const role = body.role === "admin" ? "admin" : "user";
    const status = body.status === "pending_approval" ? "pending_approval" : "active";
    const initialDepositBalance = Math.max(0, Number(body.initialDepositBalance || 0));
    const sendWelcomeEmail = body.sendWelcomeEmail !== false;

    if (!email || !email.includes("@")) {
      return NextResponse.json({ success: false, error: "Please provide a valid email address." }, { status: 400 });
    }

    if (!password || password.length < 6) {
      return NextResponse.json({ success: false, error: "Password must be at least 6 characters long." }, { status: 400 });
    }

    // Generate clean username
    let cleanUsername = String(body.username || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "");

    if (!cleanUsername || cleanUsername.length < 3) {
      const prefix = email.split("@")[0].replace(/[^a-z0-9_]/g, "") || "investor";
      const suffix = Math.floor(1000 + Math.random() * 9000);
      cleanUsername = `${prefix}_${suffix}`;
    }

    // 1. Create Auth user via Supabase Admin API (email auto-confirmed)
    const { data: createdAuth, error: createErr } = await adminSupabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName || cleanUsername,
        username: cleanUsername,
        role,
        status,
      },
      app_metadata: {
        role,
      },
    });

    if (createErr || !createdAuth?.user) {
      return NextResponse.json(
        { success: false, error: createErr?.message || "Failed to create authentication user." },
        { status: 400 }
      );
    }

    const newUserId = createdAuth.user.id;

    // 2. Ensure profile row reflects exact admin-provided fields
    const profilePayload: Record<string, any> = {
      id: newUserId,
      email,
      full_name: fullName || cleanUsername,
      username: cleanUsername,
      phone: phone || null,
      role,
      status,
      referral_code: cleanUsername,
      deposit_wallet: initialDepositBalance,
      interest_wallet: 0,
      updated_at: new Date().toISOString(),
    };

    let savedProfile: any = null;
    const { data: upsertedProfile, error: upsertErr } = await adminSupabase
      .from("profiles")
      .upsert(profilePayload, { onConflict: "id" })
      .select("*")
      .single();

    if (upsertErr) {
      console.warn("Profile upsert warning during admin user create:", upsertErr.message);
      // Fallback update if username/referral_code collided with an existing user
      const fallbackUsername = `${cleanUsername}_${Math.floor(1000 + Math.random() * 9000)}`;
      const { data: fallbackProfile, error: fallbackErr } = await adminSupabase
        .from("profiles")
        .upsert(
          {
            ...profilePayload,
            username: fallbackUsername,
            referral_code: fallbackUsername,
          },
          { onConflict: "id" }
        )
        .select("*")
        .single();

      if (fallbackErr) {
        return NextResponse.json(
          { success: false, error: `Auth user created, but saving profile failed: ${fallbackErr.message}` },
          { status: 500 }
        );
      }
      savedProfile = fallbackProfile;
    } else {
      savedProfile = upsertedProfile;
    }

    // 3. Log initial funding transaction if an initial deposit balance was provided
    if (initialDepositBalance > 0) {
      try {
        await adminSupabase.from("transactions").insert({
          user_id: newUserId,
          type: "admin_adjustment",
          wallet: "deposit_wallet",
          amount: initialDepositBalance,
          post_balance: initialDepositBalance,
          description: "Initial account opening balance credited by administration",
        });
      } catch (txErr) {
        console.warn("Could not log opening balance transaction:", txErr);
      }
    }

    // 4. Send branded welcome notification email if enabled
    let emailDispatched = false;
    if (sendWelcomeEmail) {
      try {
        const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://youhodler.top";
        await sendEmail({
          to: email,
          subject: "Welcome to YouHodler — Your Account Has Been Created",
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#08090C; color:#F8FAFC; padding:32px; border-radius:16px; max-width:560px; margin:0 auto; border:1px solid #1E293B;">
              <h2 style="margin:0 0 12px; color:#FFFFFF; font-size:22px;">Welcome to YouHodler</h2>
              <p style="color:#CBD5E1; font-size:14px; line-height:1.6;">
                Hello <strong>${fullName || cleanUsername}</strong>,<br/><br/>
                An account has been created for you by our administration desk on <strong>YouHodler</strong>.
              </p>
              <div style="background:#0F172A; border:1px solid #1E293B; border-radius:12px; padding:16px; margin:20px 0; font-size:13px; color:#E2E8F0;">
                <div style="margin-bottom:8px;"><strong>Email:</strong> ${email}</div>
                <div style="margin-bottom:8px;"><strong>Temporary Password:</strong> <code style="background:#1E293B; padding:2px 6px; border-radius:4px; color:#38BDF8;">${password}</code></div>
                <div><strong>Status:</strong> ${status === "active" ? "Active & Ready" : "Pending Review"}</div>
              </div>
              <p style="color:#94A3B8; font-size:12px;">
                For your security, please update your password after signing in.
              </p>
              <a href="${siteUrl}/login" style="display:inline-block; margin-top:12px; padding:12px 24px; background:#2563EB; color:#FFFFFF; text-decoration:none; border-radius:10px; font-weight:700; font-size:13px;">
                Sign In to Your Portal &rarr;
              </a>
            </div>
          `,
        });
        emailDispatched = true;
      } catch (emailErr) {
        console.warn("Welcome email dispatch failed:", emailErr);
      }
    }

    return NextResponse.json({
      success: true,
      user: savedProfile || {
        id: newUserId,
        email,
        full_name: fullName || cleanUsername,
        username: cleanUsername,
        phone: phone || null,
        role,
        status,
        deposit_wallet: initialDepositBalance,
        interest_wallet: 0,
      },
      emailDispatched,
      message: `Account for ${email} created successfully!${emailDispatched ? " Welcome email dispatched." : ""}`,
    });
  } catch (err: any) {
    console.error("Admin create user error:", err);
    return NextResponse.json({ success: false, error: err?.message || "Internal server error" }, { status: 500 });
  }
}
