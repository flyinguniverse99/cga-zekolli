import { NextResponse } from "next/server";
import { authorizeSupabaseUser } from "@/libs/supabase/server-auth";

export async function POST(request: Request) {
  try {
    const { uid, password, region } = await request.json();
    if (
      typeof uid !== "string" ||
      typeof password !== "string" ||
      password.length < 6 ||
      !["de", "au"].includes(region)
    ) {
      return NextResponse.json({ error: "Invalid or missing user details." }, { status: 400 });
    }

    const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
    const { client } = await authorizeSupabaseUser(region, token ?? "", "admin");
    const { error } = await client.auth.admin.updateUserById(uid, { password });
    if (error) throw error;

    return NextResponse.json({ message: "Password updated successfully." });
  } catch (error) {
    console.error("Error updating Supabase user:", error);
    const message = error instanceof Error ? error.message : "Failed to update user.";
    const status = /authentication|session|permission/i.test(message) ? 403 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
