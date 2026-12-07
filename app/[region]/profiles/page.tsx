"use client";

import { GoogleProfiles } from "@/components/google-profiles/google-profiles";
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { Suspense, useCallback } from "react";

type ProfileFilters = {
  search?: string;
  status?: string;
  verification?: string;
  page?: number;
};

function ProfilesPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const region = pathname.split('/')[1];

  const searchTerm = searchParams.get('search') || '';
  const statusFilter = searchParams.get('status') || 'all';
  const verificationFilter = searchParams.get('verification') || 'all';
  const page = searchParams.get('page') || '1';
  const profileId = searchParams.get('profile');

  const handleFiltersChange = useCallback((filters: ProfileFilters) => {
    const params = new URLSearchParams(searchParams);
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        params.set(key, String(value));
      } else {
        params.delete(key);
      }
    });
    if (profileId) {
      params.delete('profile');
    }

    const newQuery = params.toString();
    const newUrl = newQuery ? `${pathname}?${newQuery}` : pathname;
    router.push(newUrl);
  }, [searchParams, router, pathname, profileId]);

  return (
    <div className="max-w-9xl mx-auto">
      <GoogleProfiles
        initialSearchTerm={searchTerm}
        initialStatusFilter={statusFilter as any}
        initialVerificationFilter={verificationFilter as any}
        initialPage={parseInt(page, 10)}
        initialProfileId={profileId ?? undefined}
        onFiltersChange={handleFiltersChange}
      />
    </div>
  );
}


export default function ProfilesPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ProfilesPageContent />
    </Suspense>
  )
}
