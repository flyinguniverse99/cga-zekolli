"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { toast } from "@/components/ui/toast";
import {
  addQueueItemToSupabase,
  getQueueItemsFromSupabase,
  removeQueueItemFromSupabase,
  removeQueueItemsFromSupabase,
  getGoogleProfilesFromSupabase,
  getReviewRemovalRequestsFromSupabase,
  updateQueueItemInSupabase,
} from "@/libs/supabase/data";
import { useSupabase } from "@/libs/supabase/SupabaseProvider";
import type { GoogleProfile } from "@/hooks/use-google-profiles";
import { v4 as uuidv4 } from 'uuid';

export interface QueueItem {
  id: string;
  reviewLink: string;
  addedAt: string;
  price: number;
  reporter: string;
  profileId?: string;
  reviewer?: string;
  reviewText?: string;
  notes?: string;
  status?: 'pending' | 'added' | 'processed' | 'removed';
  invoiceId?: string;
  hasOwnerResponse?: boolean;
}

export interface QueueItemWithProfile extends QueueItem {
  profile?: GoogleProfile;
  submissionStatus: "pending" | "submitted" | "completed" | "failed";
  submissionDate?: string;
  requestId?: string;
}

export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export function useQueueWithProfiles(
  initialFilters?: {
    searchTerm?: string;
    reporterFilter?: string;
    profileFilter?: string;
    submissionFilter?: string;
    dateFilter?: Date | null;
    ownerResponseOnly?: boolean;
    sortOrder?: "newest" | "oldest";
  },
  initialPagination?: {
    currentPage?: number;
    pageSize?: number;
  }
) {
  const { db } = useSupabase();
  const [allQueueItems, setAllQueueItems] = useState<QueueItem[]>([]);
  const [profiles, setProfiles] = useState<GoogleProfile[]>([]);
  const [requestHistory, setRequestHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState(initialFilters?.searchTerm || "");
  const [reporterFilter, setReporterFilter] = useState<string>(
    initialFilters?.reporterFilter || "all"
  );
  const [profileFilter, setProfileFilter] = useState<string>(
    initialFilters?.profileFilter || "all"
  );
  const [submissionFilter, setSubmissionFilter] = useState<string>(
    initialFilters?.submissionFilter || "all"
  );
  const [dateFilter, setDateFilter] = useState<Date | null>(initialFilters?.dateFilter || null);
  const [ownerResponseOnly, setOwnerResponseOnly] = useState<boolean>(
    initialFilters?.ownerResponseOnly || false,
  );
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">(
    initialFilters?.sortOrder || "newest",
  );

  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: initialPagination?.currentPage || 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: initialPagination?.pageSize || 25,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const fetchQueue = useCallback(async () => {
    if (!db) return;
    setLoading(true);
    try {
      const [items, profilesData, requestsData] = await Promise.all([
        getQueueItemsFromSupabase(db),
        getGoogleProfilesFromSupabase(db),
        getReviewRemovalRequestsFromSupabase(db),
      ]);

      const sortedItems = items.sort((a,b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime());

      setAllQueueItems(
        sortedItems.map((i) => ({
          ...i,
          id: i.id!,
        }))
      );
      setProfiles(profilesData);
      setRequestHistory(requestsData);
    } catch (err) {
      console.error("Error fetching queue items:", err);
      toast({
        title: "Error",
        description: "Failed to load queue",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [db]);

  const updateQueueItem = useCallback(
    async (id: string, updatedFields: Partial<QueueItem>) => {
      if (!db) return false;
      setAllQueueItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, ...updatedFields } : item
        )
      );
      try {
        await updateQueueItemInSupabase(db, id, updatedFields);
        toast({
          title: "Success",
          description: "Queue item updated.",
        });
        return true;
      } catch (error) {
        console.error("Failed to update queue item:", error);
        fetchQueue();
        toast({
          title: "Error",
          description: "Could not update queue item.",
          variant: "destructive",
        });
        return false;
      }
    },
    [db, fetchQueue]
  );

  const addToQueue = useCallback(
    async (
      reviewLink: string,
      price: number,
      reporterEmail: string,
      profileId?: string,
      reviewer?: string,
      reviewText?: string,
      notes?: string,
      hasOwnerResponse?: boolean
    ) => {
      if (!db) return false;
      const tempId = uuidv4();
      const newItem: QueueItem = {
        id: tempId,
        reviewLink,
        addedAt: new Date().toISOString(),
        price,
        reporter: reporterEmail,
        profileId,
        reviewer,
        reviewText,
        notes,
        status: 'pending',
        hasOwnerResponse
      };
      setAllQueueItems((prev) => [newItem, ...prev].sort((a,b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()));
      try {
        console.log("Adding item to queue:", newItem);
        const id = await addQueueItemToSupabase(
          db,
          reviewLink,
          price,
          reporterEmail,
          profileId,
          reviewer || "Unknown Reviewer",
          reviewText || "[Edit]",
          notes || "",
          hasOwnerResponse
        );
        setAllQueueItems((prev) =>
          prev.map((item) =>
            item.id === tempId ? { ...item, id, status: 'added' } : item
          )
        );
        toast({
          title: "Added to Queue",
          description: "Review link has been added",
        });
        return true;
      } catch (err) {
        console.error(err);
        setAllQueueItems((prev) => prev.filter((item) => item.id !== tempId));
        toast({
          title: "Error",
          description: "Could not add to queue",
          variant: "destructive",
        });
        return false;
      }
    },
    [db]
  );

  const bulkAddToQueue = useCallback(
    async (reviews: any[], reporterEmail: string, profileId?: string, price?: number): Promise<string[]> => {
      if (!db) return [];
      const newItems: QueueItem[] = reviews.map((review) => ({
        id: uuidv4(),
        reviewLink: review.reviewUrl,
        addedAt: new Date().toISOString(),
        price: price || 10,
        reporter: reporterEmail,
        profileId: profileId,
        reviewer: review.reviewerName,
        reviewText: review.reviewText,
        notes: '',
        status: 'pending',
        hasOwnerResponse: review.hasOwnerResponse,
      }));
      setAllQueueItems((prev) => [...newItems, ...prev].sort((a,b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()));
      let successCount = 0;
      let errorCount = 0;
      const successfulReviewLinks: string[] = [];
      await Promise.allSettled(
        newItems.map(async (item) => {
          try {
            const id = await addQueueItemToSupabase(
              db,
              item.reviewLink,
              item.price,
              item.reporter,
              item.profileId,
              item.reviewer,
              item.reviewText,
              item.notes,
              item.hasOwnerResponse
            );
            successfulReviewLinks.push(item.reviewLink);
            setAllQueueItems((prev) =>
              prev.map((i) => (i.id === item.id ? { ...i, id, status: 'added' } : i))
            );
            successCount++;
          } catch (error) {
            console.error("Error adding item to queue:", error);
            setAllQueueItems((prev) => prev.filter((i) => i.id !== item.id));
            errorCount++;
          }
        })
      );
      if (successCount > 0) {
        toast({
          title: "Bulk Add Complete",
          description: `${successCount} reviews added to the queue.`,
        });
      }
      if (errorCount > 0) {
        toast({
          title: "Bulk Add Failed",
          description: `${errorCount} reviews could not be added.`,
          variant: "destructive",
        });
      }
      return successfulReviewLinks;
    },
    [db]
  );

  const removeFromQueue = useCallback(async (id: string) => {
    if (!db) return false;
    try {
      await removeQueueItemFromSupabase(db, id);
      setAllQueueItems((prev) => prev.filter((item) => item.id !== id));
      toast({ title: "Removed from Queue", description: "Item removed" });
      return true;
    } catch (err) {
      console.error(err);
      toast({
        title: "Error",
        description: "Could not remove item",
        variant: "destructive",
      });
      return false;
    }
  }, [db]);


  const itemsWithProfiles = useMemo(() => {
    const profileMap = new Map(
      profiles.map((profile) => [profile.id, profile])
    );

    const requestMap = new Map(
      requestHistory.map((request) => [request.reviewLink, request])
    );

    return allQueueItems.map((item) => {
      const matchingRequest = requestMap.get(item.reviewLink);

      let submissionStatus: "pending" | "submitted" | "completed" | "failed" =
        "pending";
      let submissionDate: string | undefined;
      let requestId: string | undefined;

      if (matchingRequest) {
        submissionStatus =
          matchingRequest.status?.toLowerCase() || "submitted";
        submissionDate = matchingRequest.submittedDate;
        requestId = matchingRequest.id;
      }

      return {
        ...item,
        profile: item.profileId
          ? profileMap.get(item.profileId)
          : undefined,
        submissionStatus,
        submissionDate,
        requestId,
      };
    });
  }, [allQueueItems, profiles, requestHistory]);

  const filteredItems = useMemo(() => {
    const filtered = itemsWithProfiles.filter((item) => {
      const matchesSearch = searchTerm
        ? item.reviewLink.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.reporter.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.profile?.name.toLowerCase().includes(searchTerm.toLowerCase())
        : true;
      const matchesReporter =
        reporterFilter === "all" || item.reporter === reporterFilter;
      const matchesProfile =
        profileFilter === "all" || item.profileId === profileFilter;
      const matchesSubmission =
        submissionFilter === "all" ||
        item.submissionStatus === submissionFilter;
      const matchesDate =
        !dateFilter ||
        new Date(item.addedAt).toDateString() ===
          dateFilter.toDateString();
      const matchesOwnerResponse =
        !ownerResponseOnly || item.hasOwnerResponse;

      return (
        matchesSearch &&
        matchesReporter &&
        matchesProfile &&
        matchesSubmission &&
        matchesDate &&
        matchesOwnerResponse
      );
    });

    return filtered.sort((a, b) =>
      sortOrder === "newest"
        ? new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
        : new Date(a.addedAt).getTime() - new Date(b.addedAt).getTime(),
    );
  }, [
    itemsWithProfiles,
    searchTerm,
    reporterFilter,
    profileFilter,
    submissionFilter,
    dateFilter,
    ownerResponseOnly,
    sortOrder,
  ]);

  const paginatedItems = useMemo(() => {
    const startIndex = (pagination.currentPage - 1) * pagination.itemsPerPage;
    const endIndex = startIndex + pagination.itemsPerPage;
    return filteredItems.slice(startIndex, endIndex);
  }, [filteredItems, pagination.currentPage, pagination.itemsPerPage]);

  useEffect(() => {
    const totalItems = filteredItems.length;
    const totalPages = Math.ceil(totalItems / pagination.itemsPerPage);
    setPagination((prev) => ({
      ...prev,
      totalItems,
      totalPages,
      hasNextPage: prev.currentPage < totalPages,
      hasPrevPage: prev.currentPage > 1,
    }));
  }, [filteredItems.length, pagination.itemsPerPage, pagination.currentPage]);

  const handlePageChange = useCallback((newPage: number) => {
    setPagination((prev) => ({ ...prev, currentPage: newPage }));
  }, []);

  const handlePageSizeChange = useCallback((newPageSize: number) => {
    setPagination((prev) => ({
      ...prev,
      itemsPerPage: newPageSize,
      currentPage: 1,
    }));
  }, []);

  const bulkRemoveFromQueue = useCallback(async () => {
    if (!db) return false;
    const ids = filteredItems.map((item) => item.id);
    if (ids.length === 0) return true;
    try {
      await removeQueueItemsFromSupabase(db, ids);
      setAllQueueItems((prev) => prev.filter((item) => !ids.includes(item.id)));
      toast({
        title: "Bulk Remove Complete",
        description: `${ids.length} item${ids.length === 1 ? "" : "s"} removed`,
      });
      return true;
    } catch (err) {
      console.error(err);
      toast({
        title: "Error",
        description: "Could not remove items",
        variant: "destructive",
      });
      return false;
    }
  }, [db, filteredItems]);

  const uniqueReporters = Array.from(
    new Set(allQueueItems.map((item) => item.reporter).filter(Boolean))
  );
  const availableProfiles = profiles.filter((profile) =>
    allQueueItems.some((item) => item.profileId === profile.id)
  );

  const stats = useMemo(() => ({
    total: filteredItems.length,
    totalValue: filteredItems.reduce((sum, item) => sum + item.price, 0),
    avgPrice:
      filteredItems.length > 0
        ? filteredItems.reduce((sum, item) => sum + item.price, 0) /
          filteredItems.length
        : 0,
    uniqueReporters: new Set(filteredItems.map((item) => item.reporter)).size,
    withProfiles: filteredItems.filter((item) => item.profile).length,
    withoutProfiles: filteredItems.filter((item) => !item.profile).length,
    pending: filteredItems.filter(
      (item) => item.submissionStatus === "pending"
    ).length,
    submitted: filteredItems.filter(
      (item) => item.submissionStatus === "submitted"
    ).length,
    completed: filteredItems.filter(
      (item) => item.submissionStatus === "completed"
    ).length,
    failed: filteredItems.filter(
      (item) => item.submissionStatus === "failed"
    ).length,
  }), [filteredItems]);

  useEffect(() => {
    fetchQueue();
  }, [fetchQueue]);

  useEffect(() => {
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  }, [searchTerm, reporterFilter, profileFilter, submissionFilter, dateFilter, ownerResponseOnly]);

  return {
    queueItems: paginatedItems,
    allQueueItems: itemsWithProfiles,
    profiles,
    loading,
    searchTerm,
    setSearchTerm,
    reporterFilter,
    setReporterFilter,
    profileFilter,
    setProfileFilter,
    submissionFilter,
    setSubmissionFilter,
    dateFilter,
    setDateFilter,
    ownerResponseOnly,
    setOwnerResponseOnly,
    sortOrder,
    setSortOrder,
    pagination,
    handlePageChange,
    handlePageSizeChange,
    uniqueReporters,
    availableProfiles,
    stats,
    addToQueue,
    bulkAddToQueue,
    removeFromQueue,
    bulkRemoveFromQueue,
    updateQueueItem,
    refreshQueue: fetchQueue,
  };
}
