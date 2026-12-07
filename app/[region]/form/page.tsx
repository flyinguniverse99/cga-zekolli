"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuth } from "@/libs/supabase/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RemovalRequestForm } from "@/components/form/removal-request-form";
import { Loader2 } from "lucide-react";

function FormContent() {
  const searchParams = useSearchParams();
  const [initialData, setInitialData] = useState<any>(null);

  useEffect(() => {
    const source = searchParams.get("source");
    const reviewText =
      source === "queue" ? sessionStorage.getItem("reviewTextForForm") || "" : "";
    const data = {
      reviewLink: searchParams.get("reviewLink") || "",
      price: Number(searchParams.get("price")) || 0,
      reporter: searchParams.get("reporter") || "",
      reviewer: searchParams.get("reviewer") || "",
      reviewText: reviewText,
      companyName: searchParams.get("companyName") || "",
      profileId: searchParams.get("profileId") || "",
    };
    if (data.reviewLink) {
      setInitialData(data);
    }
  }, [searchParams]);

  return (
    <Card className="max-w-6xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl text-cyan-400 flex items-center gap-2">
          📝 Review Removal Request
        </CardTitle>
        <CardDescription className="text-gray-300/70">
          {initialData
            ? "Review data is pre-filled. Use the copy buttons to transfer it to Google's form."
            : "Submit a request to remove a Google review. Fill in the details below."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <RemovalRequestForm initialRemovalData={initialData} />
      </CardContent>
    </Card>
  );
}

export default function FormPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const region = searchParams.get('region') || 'de';

  useEffect(() => {
    if (!loading && user?.role === "reporter") {
      router.replace(`/${region}/reporter`);
    }
  }, [user, loading, router, region]);

  if (loading || user?.role === "reporter") {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
        <p className="ml-2">Loading...</p>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto py-8">
      <Suspense
        fallback={
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400"></div>
            <span className="ml-2 text-gray-300">Loading form...</span>
          </div>
        }
      >
        <FormContent />
      </Suspense>
    </div>
  );
}
