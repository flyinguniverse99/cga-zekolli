"use client";

import { useMemo, useEffect, useState } from "react";
import { useRequestHistory, ReviewRequest } from "@/hooks/use-request-history";
import { useGoogleProfiles } from "@/hooks/use-google-profiles";
import { useQueueWithProfiles } from "@/hooks/use-queue-with-profiles";
import { getInvoicesFromSupabase } from "@/libs/supabase/data";
import type { Invoice } from "@/types/invoice";
import { useSupabase } from "@/libs/supabase/SupabaseProvider";
import type { GoogleProfile } from "@/hooks/use-google-profiles";

const DOLLARS_PER_REMOVAL = 20;

export interface ReadyInsight {
  profile: GoogleProfile;
  itemCount: number;
  totalAmount: number;
}

export interface AlmostReadyInsight {
  profile: GoogleProfile;
  itemCount: number;
  potentialAmount: number;
  completionPercentage: number;
  completedCount: number;
}

export function dedupeReviewRequests(
  requests: ReviewRequest[],
  matchProfileByName: (request: ReviewRequest) => string | undefined
): ReviewRequest[] {
  const map = new Map<string, ReviewRequest>();

  const getTime = (r: ReviewRequest) => {
    const ts: any = r.submittedAt;
    if (ts?.toMillis) return ts.toMillis();
    if (typeof ts === "number") return ts;
    if (typeof ts === "string") return new Date(ts).getTime();
    return 0;
  };

  for (const req of requests) {
    const profileId = matchProfileByName(req);
    if (!profileId) continue;
    const key = `${profileId}-${req.reviewLink}`;
    const existing = map.get(key);
    const reqWithProfile = req.profileId ? req : { ...req, profileId };
    if (!existing) {
      map.set(key, reqWithProfile);
      continue;
    }
    const existingTime = getTime(existing);
    const newTime = getTime(req);
    if (
      newTime > existingTime ||
      (newTime === existingTime && (req.attempts || 0) > (existing.attempts || 0))
    ) {
      map.set(key, reqWithProfile);
    }
  }

  return Array.from(map.values());
}

export function useBillingInsights() {
  const { db } = useSupabase();
  const { allQueueItems, loading: queueLoading } = useQueueWithProfiles();
  const { allRequests, loading: requestsLoading } = useRequestHistory({
    searchTerm: "",
    statusFilter: "all",
    reporterFilter: "all",
    profileFilter: "all",
    itemsPerPage: 1,
  });

  const { allProfiles, loading: profilesLoading } = useGoogleProfiles({
    fetchAll: true,
  });
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [invoicesLoading, setInvoicesLoading] = useState(true);

  useEffect(() => {
    async function fetchInvoices() {
      if (!db) return;
      try {
        const fetchedInvoices = await getInvoicesFromSupabase(db);
        setInvoices(fetchedInvoices);
      } catch (error) {
        console.error("Failed to fetch invoices:", error);
      } finally {
        setInvoicesLoading(false);
      }
    }
    fetchInvoices();
  }, [db]);

  const loading =
    queueLoading || requestsLoading || profilesLoading || invoicesLoading;

  const matchProfileByName = useMemo(() => {
    return (request: ReviewRequest): string | undefined => {
      if (request.profileId) return request.profileId;
      if (request.companyName) {
        const matchedProfile = allProfiles.find(p => p.name === request.companyName);
        return matchedProfile?.id;
      }
      return undefined;
    };
  }, [allProfiles]);

  const dedupedRequests = useMemo(
    () => dedupeReviewRequests(allRequests, matchProfileByName),
    [allRequests, matchProfileByName]
  );

  const invoicedReviewIds = useMemo(() => {
    return new Set(invoices.flatMap((invoice) => invoice.reviewIds));
  }, [invoices]);

  const uninvoicedRequestsByProfile = useMemo(() => {
    return dedupedRequests.reduce((acc, request) => {
      const profileId = request.profileId;
      if (!profileId || invoicedReviewIds.has(request.id)) return acc;

      if (!acc[profileId]) acc[profileId] = [];
      acc[profileId].push(request);
      return acc;
    }, {} as Record<string, ReviewRequest[]>);
  }, [dedupedRequests, invoicedReviewIds]);


  const readyForInvoicing: ReadyInsight[] = useMemo(() => {
    if (loading || !allQueueItems || !allProfiles) return [];

    const openQueueItemsByProfile = allQueueItems.reduce((acc, item) => {
      const status = item.submissionStatus?.toLowerCase();
      if ((status === "pending" || status === "submitted") && item.profileId) {
        acc[item.profileId] = true;
      }
      return acc;
    }, {} as Record<string, boolean>);

    return allProfiles
      .map((profile) => {
        if (openQueueItemsByProfile[profile.id]) return null;

        const billableItems = uninvoicedRequestsByProfile[profile.id] || [];
        if (billableItems.length === 0) return null;

        const allCompleted = billableItems.every((item) => item.status === "completed");
        if (!allCompleted) return null;

        const totalAmount = billableItems.reduce(
          (sum, item) => sum + (item.price || 0),
          0
        );
        return { profile, itemCount: billableItems.length, totalAmount };
      })
      .filter((p): p is ReadyInsight => p !== null);
  }, [allQueueItems, allProfiles, loading, uninvoicedRequestsByProfile]);

  const almostReady: AlmostReadyInsight[] = useMemo(() => {
    if (loading || !allProfiles) return [];

    return allProfiles
      .map(profile => {
        const profileRequests = uninvoicedRequestsByProfile[profile.id] || [];
        const total = profileRequests.length;
        if (total < 20) return null;

        const completedRequests = profileRequests.filter(
          req => req.status === 'completed'
        );
        const completedCount = completedRequests.length;
        const completionPercentage = (completedCount / total) * 100;
        if (completionPercentage < 85 || completedCount === total) return null;

        const potentialAmount = completedRequests.reduce(
          (sum, item) => sum + (item.price || 0),
          0
        );

        return {
          profile,
          itemCount: total,
          potentialAmount,
          completionPercentage,
          completedCount,
        };
      })
      .filter((p): p is AlmostReadyInsight => p !== null)
      .sort((a, b) => b.completionPercentage - a.completionPercentage);
  }, [allProfiles, loading, uninvoicedRequestsByProfile]);

  const totalReadyAmount = useMemo(() => {
    return readyForInvoicing.reduce((sum, item) => sum + item.totalAmount, 0);
  }, [readyForInvoicing]);

  const totalAlmostReadyAmount = useMemo(() => {
    return almostReady.reduce((sum, item) => sum + item.potentialAmount, 0);
  }, [almostReady]);

  return { readyForInvoicing, almostReady, loading, totalReadyAmount, totalAlmostReadyAmount };
}
