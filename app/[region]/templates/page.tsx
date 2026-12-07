"use client";

import { Suspense } from 'react';
import { TemplateManager } from '@/components/templates/template-manager';
import { useAuth } from "@/libs/supabase/auth-context";

export default function TemplatesPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user || user.role !== "admin") {
    return <div>You do not have permission to view this page.</div>;
  }

  return (
    <div className="max-w-9xl mx-auto">
      <Suspense fallback={<div>Loading...</div>}>
        <TemplateManager />
      </Suspense>
    </div>
  );
}
