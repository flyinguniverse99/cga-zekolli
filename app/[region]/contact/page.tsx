"use client";

import { useAuth } from "@/libs/supabase/auth-context";
import ContactInfo from "@/components/contact/contact-info";
import { Loader2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function ContactPage() {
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
    <div className="max-w-7xl mx-auto">
      <Card className="bg-gray-800 border border-gray-700">
        <CardHeader>
          <CardTitle className="text-2xl text-cyan-400">Contact</CardTitle>
          <CardDescription className="text-gray-300">
            Current contact details and request history.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ContactInfo />
        </CardContent>
      </Card>
    </div>
  );
}
