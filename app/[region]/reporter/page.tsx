"use client";

import { useAuth } from "@/libs/supabase/auth-context";
import ReporterClientListPage from "@/components/reporter/reporter-client-list";
import { ReviewStatistics } from "@/components/stats/review-statistics";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";

export default function ReporterPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
        <p className="ml-2">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-6 text-center">
        <p>You must be logged in to view this page.</p>
      </div>
    );
  }

  return (
    <div className="p-4">
      <Tabs defaultValue="clients" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="clients">Clients</TabsTrigger>
          <TabsTrigger value="stats">Stats</TabsTrigger>
        </TabsList>
        <TabsContent value="clients">
          <ReporterClientListPage />
        </TabsContent>
        <TabsContent value="stats">
          <ReviewStatistics reporterEmail={user.email} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
