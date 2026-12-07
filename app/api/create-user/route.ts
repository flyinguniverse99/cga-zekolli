import { NextResponse } from "next/server";
import { authorizeSupabaseUser } from "@/libs/supabase/server-auth";

const roles = new Set(["admin", "reporter", "editor", "viewer"]);

export async function POST(request: Request) {
  try {
    const { email, password, name, role, region } = await request.json();
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      typeof name !== "string" ||
      typeof role !== "string" ||
      !roles.has(role) ||
      !["de", "au"].includes(region)
    ) {
      return NextResponse.json({ error: "Invalid or missing user details." }, { status: 400 });
    }

    const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
    const { client } = await authorizeSupabaseUser(region, token ?? "", "admin");
    const { data, error } = await client.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name },
    });
    if (error) throw error;

    const { error: profileError } = await client
      .from("users")
      .update({ email, name, role })
      .eq("uid", data.user.id);
    if (profileError) {
      const { error: rollbackError } = await client.auth.admin.deleteUser(data.user.id);
      if (rollbackError) {
        console.error("Could not roll back partially created Supabase user:", rollbackError);
      }
      throw profileError;
    }

    return NextResponse.json({ uid: data.user.id }, { status: 201 });
  } catch (error) {
    console.error("Error creating Supabase user:", error);
    const message = error instanceof Error ? error.message : "Failed to create user.";
    const status = /authentication|session|permission/i.test(message) ? 403 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
