"use client";

import { useEffect, useMemo, useState } from "react";
import { useSupabase } from "@/libs/supabase/SupabaseProvider";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ContactDailyTrendsChart } from "./contact-daily-trends-chart";

interface ContactData {
  uid: string;
  name: string;
  email: string;
  signature?: string;
}

// Static contacts to select from while authentication is disabled.
const CONTACT_USERS: ContactData[] = [
  { uid: "1", name: "Mathilde Weiss", email: "weissmathilde0@gmail.com" },
  { uid: "2", name: "Siegfried Schuhmann", email: "siegfriedschuhmann474@gmail.com" },
  { uid: "3", name: "Lukas Schneider", email: "lukassschneiderr1@gmail.com" },
  { uid: "4", name: "Anna Schneider", email: "schneideranna334@gmail.com" },
];

export function ContactInfo() {
  const { db } = useSupabase();

  const [selectedUserId, setSelectedUserId] = useState<string>("all");
  const selectedUser = useMemo(
    () => CONTACT_USERS.find((u) => u.uid === selectedUserId) || null,
    [selectedUserId]
  );

  const [contact, setContact] = useState<ContactData | null>(null);
  const [requests, setRequests] = useState<{ submittedDate: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTimeRange, setSelectedTimeRange] = useState<
    "7d" | "30d" | "90d" | "1y"
  >("30d");

  useEffect(() => {
    const fetchContactAndRequests = async () => {
      if (!db) return;
      setLoading(true);
      try {
        let query = db
          .from("reviewRemovalRequests")
          .select("*")
          .order("submittedDate", { ascending: false });
        if (selectedUser) {
          query = query.eq("contactEmail", selectedUser.email);
        }
        const { data: requestsData, error } = await query;
        if (error) throw error;
        const rows = requestsData ?? [];
        if (selectedUser && rows.length > 0) {
          const data = rows[0];
          setContact({
            uid: selectedUser.uid,
            name: data.contactName || selectedUser.name,
            email: data.contactEmail || selectedUser.email,
            signature: data.signature || "",
          });
        } else {
          setContact(selectedUser);
        }
        setRequests(
          rows.map((row) => ({
            submittedDate: row.submittedDate as string,
          }))
        );
      } catch (err) {
        console.error("Error loading contact info:", err);
        setContact(selectedUser);
      } finally {
        setLoading(false);
      }
    };

    fetchContactAndRequests();
  }, [db, selectedUser]);

  const { dailyRequests, filteredRequestCount } = useMemo(() => {
    const now = new Date();
    const cutoff = new Date();
    switch (selectedTimeRange) {
      case "7d":
        cutoff.setDate(now.getDate() - 7);
        break;
      case "30d":
        cutoff.setDate(now.getDate() - 30);
        break;
      case "90d":
        cutoff.setDate(now.getDate() - 90);
        break;
      case "1y":
        cutoff.setFullYear(now.getFullYear() - 1);
        break;
    }
    const counts: Record<string, number> = {};
    let total = 0;
    requests.forEach((r) => {
      const submittedDate = new Date(r.submittedDate);
      if (submittedDate >= cutoff) {
        const dateOnly = submittedDate.toISOString().split("T")[0];
        counts[dateOnly] = (counts[dateOnly] || 0) + 1;
        total++;
      }
    });
    const dailyRequests = Object.entries(counts)
      .map(([date, count]) => ({ date, count }))
      .sort(
        (a, b) =>
          new Date(a.date).getTime() - new Date(b.date).getTime()
      );

    return { dailyRequests, filteredRequestCount: total };
  }, [requests, selectedTimeRange]);

  return (
    <div className="p-6 space-y-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h1 className="text-2xl font-bold text-cyan-400">Contact Information</h1>
        <Select value={selectedUserId} onValueChange={setSelectedUserId}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Select contact" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Contacts</SelectItem>
            {CONTACT_USERS.map((u) => (
              <SelectItem key={u.uid} value={u.uid}>
                {u.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {!loading && contact && (
        <div className="space-y-2 text-gray-300">
          <div>
            <span className="font-medium">Name:</span> {contact.name}
          </div>
          <div>
            <span className="font-medium">Email:</span> {contact.email}
          </div>
          <div>
            <span className="font-medium">Signature:</span> {contact.signature}
          </div>
        </div>
      )}

      {loading && (
        <div className="p-6 text-center">
          <p>Loading contact information...</p>
        </div>
      )}

      {!loading && !contact && (
        <p className="text-gray-300">Viewing aggregated data for all contacts.</p>
      )}

      {/* Stats Section */}
      {!loading && (
        <div className="mt-6 space-y-4">
          <h2 className="text-xl font-bold text-cyan-400">Stats</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle>Total Requests</CardTitle>
              </CardHeader>
              <CardContent>{filteredRequestCount}</CardContent>
            </Card>
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle>Active Days</CardTitle>
              </CardHeader>
              <CardContent>{dailyRequests.length}</CardContent>
            </Card>
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle>Avg / Day</CardTitle>
              </CardHeader>
              <CardContent>
                {dailyRequests.length
                  ? (filteredRequestCount / dailyRequests.length).toFixed(2)
                  : 0}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between mt-6">
        <h2 className="text-xl font-bold text-cyan-400 mb-4 md:mb-0">
          Daily Requests
        </h2>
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
      </div>
      <ContactDailyTrendsChart data={dailyRequests} />

      {/* Table of daily records */}
      {!loading && (
        <div className="mt-6">
          <h2 className="text-xl font-bold text-cyan-400 mb-4">
            Daily Records
          </h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Requests</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dailyRequests.map((r) => (
                <TableRow key={r.date}>
                  <TableCell>{r.date}</TableCell>
                  <TableCell>{r.count}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

export default ContactInfo;
