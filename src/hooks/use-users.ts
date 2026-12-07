"use client";

import { useState, useEffect, useCallback } from "react";
import { useSupabase } from "@/libs/supabase/SupabaseProvider";
import { getUsersFromSupabase } from "@/libs/supabase/data";
import { toast } from "@/components/ui/toast";

export interface User {
  uid: string;
  name: string;
  email: string;
  createdAt: string;
}

interface UseUsersProps {
    enabled?: boolean;
}

export function useUsers({ enabled = true }: UseUsersProps = {}) {
  const { db } = useSupabase();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(enabled);

  const fetchUsers = useCallback(async () => {
    if (!db || !enabled) {
      setUsers([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const usersList = await getUsersFromSupabase(db);
      setUsers(usersList);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast({
        title: "Error",
        description: "Failed to load users. Please try refreshing the page.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [db, enabled]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return {
    users,
    loading,
    refreshUsers: fetchUsers,
  };
}
