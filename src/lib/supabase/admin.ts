import { createClient } from "@supabase/supabase-js";
import {
  getSupabaseServiceRoleKey,
  getSupabaseUrl,
  isSupabaseConfigured,
} from "./config";

export function createAdminSupabaseClient() {
  if (!isSupabaseConfigured()) return null;
  const serviceKey = getSupabaseServiceRoleKey();
  if (!serviceKey || serviceKey.includes("your-supabase-service-role-key")) {
    return null;
  }

  return createClient(getSupabaseUrl(), serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
