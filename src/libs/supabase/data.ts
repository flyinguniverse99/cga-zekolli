import type { SupabaseClient } from "@supabase/supabase-js";
import type { Invoice } from "@/types/invoice";

type ProfileData = {
  id?: string;
  name: string;
  clientEmail?: string;
  whatsappNumber?: string;
  profileUrl: string;
  profileImage: string;
  isVerified: boolean;
  bio: string;
  location: string;
  reviewCount: number;
  photoCount: number;
  contributionLevel: string;
  addedAt: string;
  lastUpdated: string;
  tags: string[];
  notes: string;
  status: "active" | "inactive" | "suspended";
  category?: string;
  rating?: number;
  priceLevel?: string;
  phoneNumber?: string;
  website?: string;
  hours?: string;
  isUserProfile: boolean;
  reviewBreakdown?: Record<string, number>;
};

type ReviewRequestData = {
  id?: string;
  reviewLink: string;
  reviewer: string;
  reviewText: string;
  contactName: string;
  contactEmail: string;
  signature: string;
  companyName: string;
  representedHolder?: string;
  submittedDate: string;
  status: "PENDING" | "COMPLETED" | "FAILED";
  headless: boolean;
  attempts?: number;
  screenshotUrl?: string;
  lastChecked?: string;
  trackingId?: string;
  price: number;
  reporter: string;
  profileId?: string;
  invoiceId?: string;
};

type QueueItemData = {
  id?: string;
  reviewLink: string;
  addedAt: string;
  price: number;
  reporter: string;
  profileId?: string;
  reviewer?: string;
  reviewText?: string;
  notes?: string;
  status: "pending" | "added" | "processed" | "removed";
  invoiceId?: string;
  hasOwnerResponse?: boolean;
};

type UserData = {
  uid: string;
  name: string;
  email: string;
  createdAt: string;
  role?: string;
};

function throwOnError(error: { message: string } | null): void {
  if (error) throw new Error(error.message);
}

export async function addInvoiceToSupabase(
  db: SupabaseClient,
  invoiceData: Omit<Invoice, "id">,
): Promise<string> {
  const { data, error } = await db
    .from("invoices")
    .insert({
      ...invoiceData,
      invoiceDate: invoiceData.invoiceDate || new Date().toISOString(),
    })
    .select("id")
    .single();
  throwOnError(error);
  if (!data) throw new Error("Supabase did not return the new invoice ID.");
  return data.id;
}

export async function getInvoicesFromSupabase(
  db: SupabaseClient,
): Promise<Invoice[]> {
  const { data, error } = await db
    .from("invoices")
    .select("*")
    .order("invoiceDate", { ascending: false });
  throwOnError(error);
  return (data ?? []) as Invoice[];
}

export async function updateInvoiceStatusInSupabase(
  db: SupabaseClient,
  id: string,
  status: "paid" | "unpaid",
): Promise<void> {
  const { error } = await db.from("invoices").update({ status }).eq("id", id);
  throwOnError(error);
}

export async function updateInvoiceLexofficeIdInSupabase(
  db: SupabaseClient,
  id: string,
  lexofficeId: string,
): Promise<void> {
  const { error } = await db
    .from("invoices")
    .update({ lexofficeId })
    .eq("id", id);
  throwOnError(error);
}

export async function saveReviewRemovalRequestToSupabase(
  db: SupabaseClient,
  data: Omit<ReviewRequestData, "submittedDate" | "status"> & {
    attempts?: number;
  },
): Promise<string> {
  const { data: request, error } = await db
    .from("reviewRemovalRequests")
    .insert({
      ...data,
      submittedDate: new Date().toISOString(),
      status: "PENDING",
      attempts: data.attempts || 1,
      price: data.price || 0,
      reporter: data.reporter || "",
    })
    .select("id")
    .single();
  throwOnError(error);
  if (!request) throw new Error("Supabase did not return the new request ID.");
  return request.id;
}

export async function updateReviewRequestStatusInSupabase(
  db: SupabaseClient,
  requestId: string,
  status: ReviewRequestData["status"],
  region: string,
): Promise<void> {
  const { error } = await db
    .from("reviewRemovalRequests")
    .update({ status, lastChecked: new Date().toISOString() })
    .eq("id", requestId)
    .eq("region", region);
  throwOnError(error);
}

export async function setReviewRequestInvoiceId(
  db: SupabaseClient,
  requestId: string,
  invoiceId: string,
): Promise<void> {
  const { error } = await db
    .from("reviewRemovalRequests")
    .update({ invoiceId })
    .eq("id", requestId);
  throwOnError(error);
}

export async function updateTrackingId(
  db: SupabaseClient,
  requestId: string,
  trackingId: string,
  region: string,
): Promise<void> {
  const { data, error } = await db
    .from("reviewRemovalRequests")
    .update({ trackingId })
    .eq("id", requestId)
    .eq("region", region)
    .select("id")
    .maybeSingle();
  throwOnError(error);
  if (!data) {
    throw new Error("Tracking ID was not saved: the request was not found in this region.");
  }
}

export async function updateReviewLink(
  db: SupabaseClient,
  requestId: string,
  reviewLink: string,
): Promise<void> {
  const { error } = await db
    .from("reviewRemovalRequests")
    .update({ reviewLink })
    .eq("id", requestId);
  throwOnError(error);
}

export async function getReviewRemovalRequestsFromSupabase(
  db: SupabaseClient,
): Promise<Array<ReviewRequestData & { id: string }>> {
  const { data, error } = await db
    .from("reviewRemovalRequests")
    .select("*")
    .order("submittedDate", { ascending: false });
  throwOnError(error);
  return (data ?? []) as Array<ReviewRequestData & { id: string }>;
}

export async function addQueueItemToSupabase(
  db: SupabaseClient,
  reviewLink: string,
  price: number,
  reporter: string,
  profileId?: string,
  reviewer?: string,
  reviewText?: string,
  notes?: string,
  hasOwnerResponse?: boolean,
): Promise<string> {
  const { data, error } = await db
    .from("reviewQueue")
    .insert({
      reviewLink,
      price,
      reporter,
      profileId: profileId || null,
      addedAt: new Date().toISOString(),
      reviewer,
      reviewText,
      notes,
      status: "pending",
      hasOwnerResponse: hasOwnerResponse || false,
    })
    .select("id")
    .single();
  throwOnError(error);
  if (!data) throw new Error("Supabase did not return the new queue item ID.");
  return data.id;
}

export async function getQueueItemsFromSupabase(
  db: SupabaseClient,
): Promise<Array<QueueItemData & { id: string }>> {
  const { data, error } = await db
    .from("reviewQueue")
    .select("*")
    .order("addedAt", { ascending: true });
  throwOnError(error);
  return (data ?? []) as Array<QueueItemData & { id: string }>;
}

export async function removeQueueItemFromSupabase(
  db: SupabaseClient,
  id: string,
): Promise<void> {
  const { error } = await db.from("reviewQueue").delete().eq("id", id);
  throwOnError(error);
}

export async function removeQueueItemsFromSupabase(
  db: SupabaseClient,
  ids: string[],
): Promise<void> {
  if (ids.length === 0) return;
  const { error } = await db.from("reviewQueue").delete().in("id", ids);
  throwOnError(error);
}

export async function updateQueueItemInSupabase(
  db: SupabaseClient,
  id: string,
  updates: Partial<QueueItemData>,
): Promise<void> {
  const { error } = await db
    .from("reviewQueue")
    .update(updates)
    .eq("id", id);
  throwOnError(error);
}

export async function getUsersFromSupabase(
  db: SupabaseClient,
): Promise<UserData[]> {
  const { data, error } = await db
    .from("users")
    .select("uid, name, email, createdAt, role")
    .order("name");
  throwOnError(error);
  return (data ?? []) as UserData[];
}

export async function addGoogleProfileToSupabase(
  db: SupabaseClient,
  profileData: Omit<ProfileData, "id" | "addedAt" | "lastUpdated">,
): Promise<string> {
  const now = new Date().toISOString();
  const { data, error } = await db
    .from("googleProfiles")
    .insert({ ...profileData, addedAt: now, lastUpdated: now })
    .select("id")
    .single();
  throwOnError(error);
  if (!data) throw new Error("Supabase did not return the new profile ID.");
  return data.id;
}

export async function getGoogleProfilesFromSupabase(
  db: SupabaseClient,
): Promise<Array<ProfileData & { id: string }>> {
  const { data, error } = await db
    .from("googleProfiles")
    .select("*")
    .order("addedAt", { ascending: false });
  throwOnError(error);
  return (data ?? []) as Array<ProfileData & { id: string }>;
}

export async function updateGoogleProfileInSupabase(
  db: SupabaseClient,
  id: string,
  updates: Partial<ProfileData>,
): Promise<void> {
  const { error } = await db
    .from("googleProfiles")
    .update({ ...updates, lastUpdated: new Date().toISOString() })
    .eq("id", id);
  throwOnError(error);
}

export async function removeGoogleProfileFromSupabase(
  db: SupabaseClient,
  id: string,
): Promise<void> {
  const { error } = await db.from("googleProfiles").delete().eq("id", id);
  throwOnError(error);
}
