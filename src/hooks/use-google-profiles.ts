"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { toast } from "@/components/ui/toast";
import {
  addGoogleProfileToSupabase,
  getGoogleProfilesFromSupabase,
  removeGoogleProfileFromSupabase,
  updateGoogleProfileInSupabase,
} from "@/libs/supabase/data";
import { useSupabase } from "@/libs/supabase/SupabaseProvider";

export interface GoogleProfile {
  id: string;
  name: string;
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
  clientEmail?: string;
  whatsappNumber?: string;
  category?: string;
  rating?: number;
  priceLevel?: string;
  phoneNumber?: string;
  website?: string;
  hours?: string;
  isUserProfile: boolean;
  reviewBreakdown?: { [key: string]: number };
}

export type GoogleProfileMetrics = Pick<
  GoogleProfile,
  "rating" | "reviewCount" | "reviewBreakdown"
>;

export interface UseGoogleProfilesProps {
  searchTerm?: string;
  statusFilter?: "all" | "active" | "inactive" | "suspended";
  verificationFilter?: "all" | "verified" | "unverified";
  currentPage?: number;
  profilesPerPage?: number;
  fetchAll?: boolean;
  initialProfileId?: string;
}

export function useGoogleProfiles(props: UseGoogleProfilesProps | null = null) {
  const { db } = useSupabase();
  const {
    searchTerm = "",
    statusFilter = "all",
    verificationFilter = "all",
    currentPage = 1,
    profilesPerPage = 10,
    fetchAll = false,
    initialProfileId,
  } = props || {};

  const [allProfiles, setAllProfiles] = useState<GoogleProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProfiles = useCallback(async () => {
    if (!db) return;
    setLoading(true);
    try {
      const profilesData = await getGoogleProfilesFromSupabase(db);
      setAllProfiles(profilesData);
    } catch (err) {
      console.error("Error fetching profiles:", err);
      toast({
        title: "Error",
        description: "Failed to load profiles",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [db]);

  useEffect(() => {
    fetchProfiles();
  }, [fetchProfiles]);
  
  const addProfile = useCallback(
    async (profileData: Omit<GoogleProfile, "id" | "addedAt" | "lastUpdated">) => {
      if (!db) return false;
      try {
        const newId = await addGoogleProfileToSupabase(db, profileData);
        if (newId) {
          const newProfile = {
            ...profileData,
            id: newId,
            addedAt: new Date().toISOString(),
            lastUpdated: new Date().toISOString(),
          };
          setAllProfiles((prev) => [newProfile, ...prev]);
          toast({
            title: "Success",
            description: "Profile added successfully",
          });
          return true;
        }
        return false;
      } catch (error) {
        console.error("Error adding profile:", error);
        toast({
          title: "Error",
          description: "Failed to add profile",
          variant: "destructive",
        });
        return false;
      }
    },
    [db]
  );

  const updateProfile = useCallback(
    async (id: string, updates: Partial<GoogleProfile>) => {
      if (!db) return false;
      try {
        await updateGoogleProfileInSupabase(db, id, updates);
        setAllProfiles((prev) =>
          prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
        );
        toast({
          title: "Success",
          description: "Profile updated successfully",
        });
        return true;
      } catch (error) {
        console.error("Error updating profile:", error);
        toast({
          title: "Error",
          description: "Failed to update profile",
          variant: "destructive",
        });
        return false;
      }
    },
    [db]
  );

  const removeProfile = useCallback(async (id: string) => {
    if (!db) return false;
    try {
      await removeGoogleProfileFromSupabase(db, id);
      setAllProfiles((prev) => prev.filter((p) => p.id !== id));
      toast({
        title: "Success",
        description: "Profile removed successfully",
      });
      return true;
    } catch (error) {
      console.error("Error removing profile:", error);
      toast({
        title: "Error",
        description: "Failed to remove profile",
        variant: "destructive",
      });
      return false;
    }
  }, [db]);

  const filteredProfiles = useMemo(() => {
    if (initialProfileId) {
      const profile = allProfiles.find(p => p.id === initialProfileId);
      return profile ? [profile] : [];
    }
    
    return allProfiles.filter((profile) => {
      const matchesSearch = searchTerm
        ? profile.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          profile.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
          profile.bio.toLowerCase().includes(searchTerm.toLowerCase()) ||
          profile.tags.some((tag) =>
            tag.toLowerCase().includes(searchTerm.toLowerCase())
          )
        : true;

      const matchesStatus =
        statusFilter === "all" || profile.status === statusFilter;
      const matchesVerification =
        verificationFilter === "all" ||
        (verificationFilter === "verified" && profile.isVerified) ||
        (verificationFilter === "unverified" && !profile.isVerified);

      return matchesSearch && matchesStatus && matchesVerification;
    });
  }, [allProfiles, searchTerm, statusFilter, verificationFilter, initialProfileId]);
  
  const paginatedProfiles = useMemo(() => {
    if (fetchAll) {
      return filteredProfiles;
    }
    const startIndex = (currentPage - 1) * profilesPerPage;
    const endIndex = startIndex + profilesPerPage;
    return filteredProfiles.slice(startIndex, endIndex);
  }, [filteredProfiles, currentPage, profilesPerPage, fetchAll]);

  const totalPages = fetchAll ? 1 : Math.ceil(filteredProfiles.length / profilesPerPage);

  const stats = useMemo(
    () => ({
      total: allProfiles.length, // Corrected to use allProfiles
      verified: allProfiles.filter((p) => p.isVerified).length,
      active: allProfiles.filter((p) => p.status === "active").length,
      totalReviews: allProfiles.reduce((sum, p) => sum + p.reviewCount, 0),
      totalPhotos: allProfiles.reduce((sum, p) => sum + p.photoCount, 0),
      avgReviews:
        allProfiles.length > 0
          ? Math.round(
              allProfiles.reduce((sum, p) => sum + p.reviewCount, 0) /
                allProfiles.length
            )
          : 0,
    }),
    [allProfiles]
  );

  return {
    profiles: paginatedProfiles,
    allProfiles: allProfiles,
    filteredProfilesCount: filteredProfiles.length,
    loading,
    stats,
    addProfile,
    updateProfile,
    removeProfile,
    refreshProfiles: fetchProfiles,
    totalPages,
    profilesPerPage,
  };
}
