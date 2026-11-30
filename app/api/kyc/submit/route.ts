import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getAdminSupabase } from "@/lib/supabase/admin";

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

    const body = await req.json();
    const {
      userId: impersonatedUserId,
      document_type,
      document_number,
      document_front_url,
      document_back_url,
      address_proof_url,
    } = body;

    // Use authenticated user ID or impersonated ID if admin
    let targetUserId = user?.id;
    if (impersonatedUserId && user) {
      // Check if user is admin before allowing impersonation
      const { data: profile } = await userClient
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();
      if (profile?.role === "admin") {
        targetUserId = impersonatedUserId;
      }
    }

    if (!targetUserId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Please sign in to submit KYC." },
        { status: 401 }
      );
    }

    if (!document_type || !document_front_url) {
      return NextResponse.json(
        { success: false, error: "Please select a document type and attach the front image." },
        { status: 400 }
      );
    }

    const adminSupabase = getAdminSupabase();

    // 1. Insert new KYC request
    const { data: kycData, error: insertError } = await adminSupabase
      .from("kyc_requests")
      .insert({
        user_id: targetUserId,
        document_type,
        document_number: document_number || null,
        document_front_url,
        document_back_url: document_back_url || null,
        address_proof_url: address_proof_url || null,
        status: "pending",
      })
      .select()
      .single();

    if (insertError) {
      console.error("KYC insert error:", insertError);
      return NextResponse.json(
        { success: false, error: insertError.message },
        { status: 500 }
      );
    }

    // 2. Update profile KYC status to pending
    await adminSupabase
      .from("profiles")
      .update({
        kyc_status: "pending",
      })
      .eq("id", targetUserId);

    return NextResponse.json({
      success: true,
      data: kycData,
      message: "KYC documents submitted successfully. Verification is now pending review.",
    });
  } catch (err: any) {
    console.error("KYC submit route error:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Internal server error" },
      { status: 500 }
    );
  }
}
