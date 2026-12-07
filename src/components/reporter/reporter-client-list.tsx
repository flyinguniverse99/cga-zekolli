"use client";

import { useEffect, useState, useMemo } from "react";
import { useAuth } from "@/libs/supabase/auth-context";
import { useSupabase } from "@/libs/supabase/SupabaseProvider";
import { usePathname } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Loader2, Search } from "lucide-react";
import { ProfileQuickAccess } from "./ProfileQuickAccess";
import { TargetRatingCalculator } from "./TargetRatingCalculator";
import { ClientPagination } from "./ClientPagination";
import { ClientProfileCard } from "./ClientProfileCard";
import type { GoogleProfileMetrics } from "@/hooks/use-google-profiles";

interface Profile {
  id: string;
  name: string;
  profileUrl: string;
  reviewCount?: number;
  rating?: number;
  location?: string;
  notes?: string;
}

export default function ReporterClientListPage() {
  const { user, loading: authLoading } = useAuth();
  const { db } = useSupabase();
  const pathname = usePathname();
  const region = pathname.split("/")[1] || "de";

  const [myClientIds, setMyClientIds] = useState<Set<string>>(new Set());
  const [allProfiles, setAllProfiles] = useState<Profile[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [fetchedProfile, setFetchedProfile] = useState<GoogleProfileMetrics | null>(null);
  
  // State for filters and pagination
  const [showOnlyMyClients, setShowOnlyMyClients] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);

  useEffect(() => {
    if (authLoading || !db || !user?.email) return;

    const reporterEmail = user.email;
    const fetchClientIds = async () => {
      const ids = new Set<string>();
      const [queueResult, historyResult] = await Promise.all([
        db.from("reviewQueue").select("profileId").eq("reporter", reporterEmail),
        db.from("reviewRemovalRequests").select("profileId").eq("reporter", reporterEmail),
      ]);
      if (queueResult.error) throw queueResult.error;
      if (historyResult.error) throw historyResult.error;

      queueResult.data?.forEach((row) => row.profileId && ids.add(row.profileId));
      historyResult.data?.forEach((row) => row.profileId && ids.add(row.profileId));

      setMyClientIds(ids);
    };

    fetchClientIds();
  }, [db, user, authLoading]);

  useEffect(() => {
    if (authLoading || !db) return;
    setLoading(true);
    let active = true;
    const fetchProfiles = async () => {
      const { data, error } = await db
        .from("googleProfiles")
        .select("*")
        .order("name");
      if (error) {
        console.error("Error fetching all profiles:", error);
        if (active) setLoading(false);
        return;
      }
      if (active) {
        setAllProfiles((data ?? []) as Profile[]);
        setLoading(false);
      }
    };

    void fetchProfiles();
    const channel = db
      .channel(`google-profiles-${region}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "googleProfiles",
          filter: `region=eq.${region}`,
        },
        () => void fetchProfiles(),
      )
      .subscribe((status) => {
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          console.error(`Supabase profile subscription failed: ${status}`);
        }
      });

    return () => {
      active = false;
      void db.removeChannel(channel);
    };
  }, [db, authLoading, region]);

  const filteredProfiles = useMemo(() => {
    let profiles = allProfiles;
    if (showOnlyMyClients) {
        profiles = profiles.filter(p => myClientIds.has(p.id));
    }
    if (searchTerm) {
        profiles = profiles.filter((p) =>
            p.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }
    return profiles;
  }, [allProfiles, searchTerm, showOnlyMyClients, myClientIds]);

  const paginatedProfiles = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredProfiles.slice(startIndex, startIndex + pageSize);
  }, [filteredProfiles, currentPage, pageSize]);

  const totalPages = useMemo(() => {
    return Math.ceil(filteredProfiles.length / pageSize);
  }, [filteredProfiles, pageSize]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, pageSize, showOnlyMyClients]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
        <p className="ml-2">Lade Profile...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          Kundenprofile
        </h1>
        <p className="text-gray-600">
          Durchsuchen Sie alle Profile und verwalten Sie Ihre zugewiesenen Kunden.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <ProfileQuickAccess onProfileFetched={setFetchedProfile} />
        <TargetRatingCalculator profile={fetchedProfile} />
      </div>

      <Card className="mb-8">
        <CardContent className="p-4 flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-[300px]">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Alle Profile nach Name durchsuchen..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 text-black"
            />
          </div>
          <div className="flex items-center gap-2">
            <Checkbox id="my-clients-filter" checked={showOnlyMyClients} onCheckedChange={(checked) => setShowOnlyMyClients(!!checked)} />
            <Label htmlFor="my-clients-filter" className="text-sm text-gray-400">Nur meine Kunden anzeigen</Label>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-400">Profile pro Seite:</label>
             <Select value={String(pageSize)} onValueChange={(value) => setPageSize(Number(value))}>
                <SelectTrigger className="w-24">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="12">12</SelectItem>
                    <SelectItem value="24">24</SelectItem>
                    <SelectItem value="48">48</SelectItem>
                    <SelectItem value="96">96</SelectItem>
                </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {paginatedProfiles.map((profile) => (
            <ClientProfileCard 
                key={profile.id}
                profile={profile}
                isMyClient={myClientIds.has(profile.id)}
                region={region}
            />
        ))}
      </div>
      
      {paginatedProfiles.length > 0 && (
        <ClientPagination 
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
        />
      )}

      {filteredProfiles.length === 0 && !loading && (
        <div className="text-center py-16">
          <h3 className="text-xl font-semibold">Keine Profile gefunden</h3>
          <p className="text-gray-500">Versuchen Sie, Ihre Filter anzupassen.</p>
        </div>
      )}
    </div>
  );
}
