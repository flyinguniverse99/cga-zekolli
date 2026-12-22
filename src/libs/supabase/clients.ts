import { createClient, type SupabaseClient } from "@supabase/supabase-js";

type Region = "de" | "au";

const browserClients = new Map<Region, SupabaseClient>();

export function getSupabaseAuthStorageKey(): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) {
    throw new Error("Supabase browser configuration is missing.");
  }

  const projectRef = new URL(url).hostname.split(".")[0];
  return `sb-${projectRef}-auth-token`;
}

function assertRegion(region: string): asserts region is Region {
  if (region !== "de" && region !== "au") {
    throw new Error(`Unsupported region: ${region}`);
  }
}

export function getSupabaseClient(region: string): SupabaseClient {
  assertRegion(region);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("Supabase browser configuration is missing.");
  }

  const existingClient = browserClients.get(region);
  if (existingClient) return existingClient;

  const client = createClient(url, key, {
    auth: {
      storageKey: getSupabaseAuthStorageKey(),
    },
    global: {
      headers: { "x-app-region": region },
    },
  });
  browserClients.set(region, client);
  return client;
}

export function getSupabaseAdminClient(region: string): SupabaseClient {
  assertRegion(region);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey =
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error("Supabase server configuration is missing.");
  }

  return createClient(url, serviceRoleKey, {
    global: {
      headers: { "x-app-region": region },
    },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
