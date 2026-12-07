import "server-only";

import type { User } from "@supabase/supabase-js";
import { getSupabaseAdminClient } from "./clients";

export async function authorizeSupabaseUser(
  region: string,
  accessToken: string,
  requiredRole?: "admin",
): Promise<{ client: ReturnType<typeof getSupabaseAdminClient>; user: User }> {
  if (!accessToken) throw new Error("Authentication is required.");

  const client = getSupabaseAdminClient(region);
  const { data, error } = await client.auth.getUser(accessToken);
  if (error || !data.user) throw new Error("Your session is invalid or expired.");

  if (requiredRole) {
    const { data: profile, error: profileError } = await client
      .from("users")
      .select("role")
      .eq("uid", data.user.id)
      .maybeSingle();

    if (profileError) throw new Error(`Could not verify access role: ${profileError.message}`);
    if (profile?.role !== requiredRole) {
      throw new Error("You do not have permission to perform this action.");
    }
  }

  return { client, user: data.user };
}
