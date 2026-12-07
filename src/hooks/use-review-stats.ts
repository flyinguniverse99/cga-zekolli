"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useSupabase } from "@/libs/supabase/SupabaseProvider";
import { toast } from "@/components/ui/toast";
import { getInvoicesFromSupabase } from "@/libs/supabase/data";
import type { Invoice } from "@/types/invoice";

// Interfaces
export interface ReviewRequest {
  id: string;
  reviewLink: string;
  reviewer: string;
  reviewText: string;
  companyName: string;
  contactName: string;
  contactEmail: string;
  signature: string;
  representedHolder: string;
  status: "PENDING" | "COMPLETED" | "FAILED";
  submittedDate: Date;
  attempts: number;
  headless: boolean;
  trackingId?: string;
  price?: number;
  reporter?: string;
  invoiceId?: string;
}

export interface DailyDatum {
  date: string;
  submitted: number;
  completed: number;
  failed: number;
}

export type DailyContactDatum = { date: string } & Record<string, number>;

export interface MonthlyDatum {
  month: string;
  requests: number;
  successes: number;
  successRatePercent: number;
  revenue: number;
}

export interface PerformanceStat {
  name: string;
  requests: number;
  successes: number;
  successRate: number;
  revenue: number;
  avgPrice: number;
}

export interface OverviewStats {
  total: number;
  successful: number;
  pending: number;
  failed: number;
  totalRevenue: number;
  successfulRevenue: number;
  uniqueReporters: number;
  uniqueCompanies: number;
  successRate: number;
  costPerSuccess: number;
  avgDays: number;
  avgPrice: number;
  paid: number;
  unpaid: number;
  paidSuccessful: number;
  unpaidSuccessful: number;
  paidSuccessRate: number;
  unpaidSuccessRate: number;
  paidRevenue: number;
  paidPending: number;
  unpaidPending: number;
  paidFailed: number;
  unpaidFailed: number;
}

const isSuccessful = (status: string) => status === "COMPLETED";

export const useReviewStats = (
  selectedTimeRange: "7d" | "30d" | "90d" | "1y",
  reporterEmail?: string
) => {
  const { db } = useSupabase();
  const [requests, setRequests] = useState<ReviewRequest[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStatsData = useCallback(async () => {
    if (!db) {
      return;
    }
    setLoading(true);
    try {
      const [requestsResult, invoicesData] = await Promise.all([
        db
          .from("reviewRemovalRequests")
          .select("*")
          .order("submittedDate", { ascending: false }),
        getInvoicesFromSupabase(db),
      ]);
      if (requestsResult.error) throw requestsResult.error;

      const requestsData: ReviewRequest[] = (requestsResult.data ?? []).map((d) => {
        const rawStatus = d.status?.toUpperCase();
        let status: "PENDING" | "COMPLETED" | "FAILED";
        if (rawStatus === "COMPLETED" || rawStatus === "PAID" || rawStatus === "UNPAID") {
          status = "COMPLETED";
        } else if (rawStatus === "FAILED") {
          status = "FAILED";
        } else {
          status = "PENDING";
        }
        return {
          id: d.id,
          reviewLink: d.reviewLink,
          reviewer: d.reviewer,
          reviewText: d.reviewText,
          companyName: d.companyName,
          contactName: d.contactName,
          contactEmail: d.contactEmail,
          signature: d.signature,
          representedHolder: d.representedHolder || "",
          status,
          submittedDate: new Date(d.submittedDate),
          attempts: d.attempts || 1,
          headless: d.headless || false,
          trackingId: d.trackingId || undefined,
          price: d.price || 0,
          reporter: d.reporter || "Unknown",
          invoiceId: d.invoiceId,
        };
      });

      const filteredByReporter = reporterEmail
        ? requestsData.filter((r) => r.reporter === reporterEmail)
        : requestsData;

      setRequests(filteredByReporter);
      setInvoices(invoicesData);
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Failed to load statistics");
      toast({
        title: "Error",
        description: "Failed to load statistics",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [db, reporterEmail]);

  useEffect(() => {
    fetchStatsData();
  }, [fetchStatsData]);

  const filteredRequests = useMemo(() => {
    const now = new Date();
    const cutoffDate = new Date();
    switch (selectedTimeRange) {
      case "7d": cutoffDate.setDate(now.getDate() - 7); break;
      case "30d": cutoffDate.setDate(now.getDate() - 30); break;
      case "90d": cutoffDate.setDate(now.getDate() - 90); break;
      case "1y": cutoffDate.setFullYear(now.getFullYear() - 1); break;
    }
    return requests.filter((r) => r.submittedDate >= cutoffDate);
  }, [requests, selectedTimeRange]);

  const { overviewStats, dailyData, dailyContactData, topContacts, monthlyData, reporterStats, profileStats, funnelData } = useMemo(() => {
    const invoiceStatusMap = new Map(invoices.map(inv => [inv.id, inv.status]));

    const successfulRequests = filteredRequests.filter(r => isSuccessful(r.status));
    
    const paidRequests = successfulRequests.filter(r => r.invoiceId && invoiceStatusMap.get(r.invoiceId) === 'paid');
    const unpaidRequests = successfulRequests.filter(r => !r.invoiceId || invoiceStatusMap.get(r.invoiceId) !== 'paid');

    const total = filteredRequests.length;
    const successful = successfulRequests.length;
    const pending = filteredRequests.filter((r) => r.status === "PENDING").length;
    const failed = filteredRequests.filter((r) => r.status === "FAILED").length;
    
    const completedWithPrice = filteredRequests.filter((r) => ["COMPLETED", "FAILED"].includes(r.status));
    const days = completedWithPrice.reduce((sum, r) => sum + Math.ceil((new Date().getTime() - r.submittedDate.getTime()) / (1000 * 60 * 60 * 24)), 0);
    const avgDays = completedWithPrice.length ? Number((days / completedWithPrice.length).toFixed(1)) : 0;
    
    const successRate = total ? Math.round((successful / total) * 100) : 0;
    
    // Total revenue from ALL requests to match the history page
    const totalRevenue = filteredRequests.reduce((sum, r) => sum + (r.price || 0), 0);
    // Successful revenue from only successful requests
    const successfulRevenue = successfulRequests.reduce((sum, r) => sum + (r.price || 0), 0);
    // Average price per request
    const avgPrice = total ? totalRevenue / total : 0;

    const uniqueReporters = new Set(filteredRequests.map((r) => r.reporter)).size;
    const uniqueCompanies = new Set(filteredRequests.map((r) => r.companyName)).size;
    // Cost per success based on total revenue and successful count
    const costPerSuccess = successful ? totalRevenue / successful : 0;

    const paidSuccessful = paidRequests.length;
    const unpaidSuccessful = unpaidRequests.length;

    const paidSuccessRate = successful > 0 ? Math.round((paidSuccessful / successful) * 100) : 0;
    const unpaidSuccessRate = successful > 0 ? Math.round((unpaidSuccessful / successful) * 100) : 0;

    const paidRevenue = paidRequests.reduce((sum, r) => sum + (r.price || 0), 0);

    const overviewStats: OverviewStats = {
        total,
        successful,
        pending,
        failed,
        totalRevenue,
        successfulRevenue,
        uniqueReporters,
        uniqueCompanies,
        successRate,
        costPerSuccess,
        avgDays,
        avgPrice,
        paid: paidSuccessful,
        unpaid: unpaidSuccessful,
        paidSuccessful,
        unpaidSuccessful,
        paidSuccessRate,
        unpaidSuccessRate,
        paidRevenue,
        paidPending: 0, 
        unpaidPending: pending,
        paidFailed: 0,
        unpaidFailed: failed,
    };

    const funnelData = [
        { name: 'Total Requests', value: total },
        { name: 'Completed', value: successful + failed },
        { name: 'Successful', value: successful },
    ];
    
    const dailyData = Array.from(
      filteredRequests.reduce((map, r) => {
        const date = r.submittedDate.toISOString().split("T")[0];
        const entry = map.get(date) || { date, submitted: 0, completed: 0, failed: 0 };
        entry.submitted++;
        if (isSuccessful(r.status)) entry.completed++;
        if (r.status === "FAILED") entry.failed++;
        map.set(date, entry);
        return map;
      }, new Map<string, DailyDatum>()).values()
    ).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const monthlyData = Array.from(
        filteredRequests.reduce((map, r) => {
            const month = r.submittedDate.toLocaleString('default', { month: 'short', year: '2-digit' });
            const entry = map.get(month) || { month, requests: 0, successes: 0, revenue: 0 };
            entry.requests++;
            if (isSuccessful(r.status)) {
                entry.successes++;
                entry.revenue += r.price || 0;
            }
            map.set(month, entry);
            return map;
        }, new Map<string, {month: string, requests: number, successes: number, revenue: number}>()).values()
    ).map(m => ({
        ...m,
        successRatePercent: m.requests > 0 ? Math.round((m.successes / m.requests) * 100) : 0
    })).sort((a,b) => new Date(a.month).getTime() - new Date(b.month).getTime());

    const contactTotals = filteredRequests.reduce((map, r) => {
        const name = r.contactName || 'Unknown';
        map.set(name, (map.get(name) || 0) + 1);
        return map;
    }, new Map<string, number>());

    const topContacts = Array.from(contactTotals.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([name]) => name);

    const dailyContactData = Array.from(
        filteredRequests.reduce((map, r) => {
            const date = r.submittedDate.toISOString().split('T')[0];
            const contact = r.contactName || 'Unknown';
            const entry = map.get(date) || { date: date };
            entry[contact] = (typeof entry[contact] === "number" ? entry[contact] : 0) + 1;
            map.set(date, entry);
            return map;
        }, new Map<string, Record<string, number | string>>()).values()
    )
    .sort((a, b) => new Date(a.date as string).getTime() - new Date(b.date as string).getTime())
    .map(entry => {
        topContacts.forEach(c => {
            if (typeof entry[c] !== 'number') {
                entry[c] = 0;
            }
        });
        return entry as DailyContactDatum;
    });
    
    const createPerfStats = (key: 'reporter' | 'companyName') => {
        const statsMap = new Map<string, PerformanceStat>();
        filteredRequests.forEach(req => {
            const name = req[key] || 'Unknown';
            const existing = statsMap.get(name) || { name, requests: 0, successes: 0, revenue: 0, successRate: 0, avgPrice: 0 };
            existing.requests++;
            existing.revenue += req.price || 0;
            if (isSuccessful(req.status)) {
              existing.successes++;
            }
            statsMap.set(name, existing);
        });
        return Array.from(statsMap.values()).map(s => ({
            ...s,
            successRate: s.requests ? Math.round((s.successes / s.requests) * 100) : 0,
            avgPrice: s.requests ? s.revenue / s.requests : 0,
        })).sort((a, b) => b.requests - a.requests);
    }
    
    return { overviewStats, dailyData, dailyContactData, topContacts, monthlyData, reporterStats: createPerfStats('reporter'), profileStats: createPerfStats('companyName'), funnelData };
  }, [filteredRequests, invoices]);

  return { loading, error, requests, filteredRequests, stats: overviewStats, monthlyData, dailyData, dailyContactData, topContacts, reporterStats, profileStats, funnelData, fetchRequests: fetchStatsData };
};
