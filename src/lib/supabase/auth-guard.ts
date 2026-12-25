import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function requireAdminSession() {
  if (!isSupabaseConfigured()) {
    return {
      authorized: true,
      mode: "mock" as const,
      userId: null,
      adminClient: null,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      authorized: false,
      status: 500,
      error: "Supabase server client unavailable",
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      authorized: false,
      status: 401,
      error: "Authentication required",
    };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") {
    return {
      authorized: false,
      status: 403,
      error: "Admin privileges required",
    };
  }

  const adminClient = createAdminSupabaseClient() ?? supabase;

  return {
    authorized: true,
    mode: "supabase" as const,
    userId: user.id,
    adminClient,
  };
}
