import type { SupabaseClient } from "@supabase/supabase-js";
import type { UserProfile, UserRole } from "@/types/user";

export const userService = {
  async getUserProfile(db: SupabaseClient, uid: string): Promise<UserProfile | null> {
    const { data, error } = await db
      .from("users")
      .select("*")
      .eq("uid", uid)
      .maybeSingle();
    if (error) throw new Error(`Failed to load user profile: ${error.message}`);
    return data as UserProfile | null;
  },

  async createUserProfile(
    db: SupabaseClient,
    uid: string,
    email: string,
    name?: string,
    photoURL?: string,
  ): Promise<UserProfile> {
    const userProfile: UserProfile = {
      uid,
      email,
      role: "reporter",
      name,
      avatarUrl: photoURL,
    };
    const { error } = await db.from("users").upsert(userProfile, { onConflict: "uid" });
    if (error) throw new Error(`Failed to create user profile: ${error.message}`);
    return userProfile;
  },

  async listUsers(db: SupabaseClient): Promise<UserProfile[]> {
    const { data, error } = await db.from("users").select("*").order("name");
    if (error) throw new Error(`Failed to list users: ${error.message}`);
    return (data ?? []) as UserProfile[];
  },

  async updateUserRole(db: SupabaseClient, uid: string, role: UserRole): Promise<void> {
    const { error } = await db.from("users").update({ role }).eq("uid", uid);
    if (error) throw new Error(`Failed to update user role: ${error.message}`);
  },
};
