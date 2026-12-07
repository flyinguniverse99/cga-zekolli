"use client";

import { useState, Suspense, lazy } from "react";
import { useReviewStats, ReviewRequest } from "@/hooks/use-review-stats";
import { useAuth } from "@/libs/supabase/auth-context";
import { useSupabase } from "@/libs/supabase/SupabaseProvider";
import { FaTimes } from "react-icons/fa";
import {
  RefreshCw,
  LayoutGrid,
  TrendingUp,
  BarChart2,
  PieChart,
} from "lucide-react";
import { TemplateSelectionModal } from "@/components/request-history/TemplateSelectionModal";
import type { LegalTemplate } from "@/libs/models/template";
import { submitReviewRemoval } from "@/app/api/review-removal/action";
import { toast } from "@/components/ui/toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const StatsCardGrid = lazy(() =>
  import("./stats-card-grid").then((module) => ({
    default: module.StatsCardGrid,
  }))
);
const DailyTrendsChart = lazy(() =>
  import("./daily-trends-chart").then((module) => ({
    default: module.DailyTrendsChart,
  }))
);
const MonthlyTrendsChart = lazy(() =>
  import("./monthly-trends-chart").then((module) => ({
    default: module.MonthlyTrendsChart,
  }))
);
const RevenueTrendsChart = lazy(() =>
  import("./revenue-trends-chart").then((module) => ({
    default: module.RevenueTrendsChart,
  }))
);
const DailyContactTrendsChart = lazy(() =>
  import("./daily-contact-trends-chart").then((module) => ({
    default: module.DailyContactTrendsChart,
  }))
);
const StatusDistributionChart = lazy(() =>
  import("./status-distribution-chart").then((module) => ({
    default: module.StatusDistributionChart,
  }))
);
const SuccessFunnel = lazy(() =>
  import("./success-funnel").then((module) => ({
    default: module.SuccessFunnel,
  }))
);
const PerformanceTable = lazy(() =>
  import("./performance-table").then((module) => ({
    default: module.PerformanceTable,
  }))
);

function ComponentLoader() {
  return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-400"></div>
    </div>
  );
}

export function ReviewStatistics({ className = "", reporterEmail }: { className?: string; reporterEmail?: string }) {
  const [selectedTimeRange, setSelectedTimeRange] = useState<
    "7d" | "30d" | "90d" | "1y"
  >("30d");
  const {
    loading,
    error,
    stats,
    dailyData,
    dailyContactData,
    topContacts,
    monthlyData,
    reporterStats,
    profileStats,
    funnelData,
    fetchRequests,
  } = useReviewStats(selectedTimeRange, reporterEmail);
  const { user } = useAuth();
  const { db, region } = useSupabase();
  const [selectedRequest, setSelectedRequest] = useState<ReviewRequest | null>(
    null
  );
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const handleTemplateSelected = async (template: LegalTemplate) => {
    if (!selectedRequest) return;
    setProcessingId(selectedRequest.id);
    setShowTemplateModal(false);
    try {
      const { data, error } = await db.auth.getSession();
      if (error) throw error;
      if (!data.session?.access_token) throw new Error("Please sign in again before retrying.");
      const result = await submitReviewRemoval({
        ...selectedRequest,
        customTemplate: template.content,
      }, region, data.session.access_token);
      if (result.success) {
        toast({
          title: "Retry Successful",
          description: "Resubmitted successfully",
        });
        fetchRequests();
      } else {
        toast({
          title: "Retry Failed",
          description: result.message || "",
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error(err);
      toast({
        title: "Error",
        description: "Unexpected error",
        variant: "destructive",
      });
    } finally {
      setProcessingId(null);
    }
  };

  if (error)
    return (
      <Card className="bg-red-900/20 border-red-500/30 text-red-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FaTimes /> Error Loading Stats
          </CardTitle>
          <CardDescription className="text-red-300">{error}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={() => fetchRequests()} variant="destructive">
            Try Again
          </Button>
        </CardContent>
      </Card>
    );

  return (
    <div className={`space-y-8 ${className}`}>
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-100">
            Performance Statistics
          </h1>
          <p className="text-slate-400 mt-1">
            Track metrics and analyze trends for your review removal campaigns.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 bg-slate-800/50 border border-slate-700/50 rounded-md p-1">
            {(["7d", "30d", "90d", "1y"] as const).map((range) => (
              <Button
                key={range}
                size="sm"
                variant={selectedTimeRange === range ? "default" : "ghost"}
                onClick={() => setSelectedTimeRange(range)}
                className={`text-xs ${
                  selectedTimeRange === range
                    ? "bg-slate-600"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {range === "7d" && "7 Days"}
                {range === "30d" && "30 Days"}
                {range === "90d" && "90 Days"}
                {range === "1y" && "1 Year"}
              </Button>
            ))}
          </div>
          <Button
            onClick={() => fetchRequests()}
            disabled={loading}
            variant="outline"
            size="sm"
            className="h-9"
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        </div>
      </header>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 gap-2">
          <TabsTrigger value="overview">
            <LayoutGrid className="w-4 h-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="trends">
            <TrendingUp className="w-4 h-4 mr-2" />
            Trends
          </TabsTrigger>
          <TabsTrigger value="distribution">
            <PieChart className="w-4 h-4 mr-2" />
            Distribution
          </TabsTrigger>
          <TabsTrigger value="performance">
            <BarChart2 className="w-4 h-4 mr-2" />
            Performance
          </TabsTrigger>
        </TabsList>

        <Suspense fallback={<ComponentLoader />}>
          <TabsContent value="overview" className="mt-6 space-y-6">
            <StatsCardGrid stats={stats} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <PerformanceTable
                title="Reporter Performance"
                data={reporterStats}
              />
              <SuccessFunnel data={funnelData} />
            </div>
          </TabsContent>

          <TabsContent value="trends" className="mt-6 space-y-6">
            <DailyTrendsChart data={dailyData} />
            {user?.role === "admin" && (
              <DailyContactTrendsChart
                data={dailyContactData}
                contacts={topContacts}
              />
            )}
            <MonthlyTrendsChart data={monthlyData} />
            <RevenueTrendsChart data={monthlyData} />
          </TabsContent>

          <TabsContent value="distribution" className="mt-6">
            <StatusDistributionChart stats={stats} />
          </TabsContent>

          <TabsContent value="performance" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <PerformanceTable
                title="Reporter Performance"
                data={reporterStats}
              />
              <PerformanceTable
                title="Profile Performance"
                data={profileStats}
              />
            </div>
          </TabsContent>
        </Suspense>
      </Tabs>

      {showTemplateModal && selectedRequest && (
        <TemplateSelectionModal
          isOpen={showTemplateModal}
          reviewData={{
            reviewer: selectedRequest.reviewer,
            companyName: selectedRequest.companyName,
            reviewText: selectedRequest.reviewText,
            businessName: selectedRequest.companyName,
            reviewLink: selectedRequest.reviewLink,
          }}
          onClose={() => setShowTemplateModal(false)}
          onSelectTemplate={handleTemplateSelected}
        />
      )}
    </div>
  );
}
