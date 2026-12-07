"use client";

import { useAuth } from "@/libs/supabase/auth-context";
import UserManagementPage from "@/components/user-management/user-management-page";

export default function UserManagement() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user || user.role !== "admin") {
    return <div>You do not have permission to view this page.</div>;
  }

  return (
    <div>
      <UserManagementPage />
    </div>
  );
}
