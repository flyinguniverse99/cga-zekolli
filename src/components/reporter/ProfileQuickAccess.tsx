"use client";

import { ProfileAddForm } from '@/components/google-profiles/profile-add-form';
import { useGoogleProfiles } from '@/hooks/use-google-profiles';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { GoogleProfileMetrics } from "@/hooks/use-google-profiles";

interface ProfileQuickAccessProps {
    onProfileFetched: (profile: GoogleProfileMetrics) => void;
}

export function ProfileQuickAccess({ onProfileFetched }: ProfileQuickAccessProps) {
    const { profiles, addProfile, loading: isAdding } = useGoogleProfiles({ fetchAll: true });

    return (
        <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
                <CardTitle className="text-cyan-400">Schnellaktionen</CardTitle>
                <CardDescription className="text-gray-400">
                    Ein neues Google-Profil per URL abrufen oder direkt zum System hinzufügen.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <ProfileAddForm 
                    profiles={profiles} 
                    onAdd={addProfile} 
                    onProfileFetched={onProfileFetched}
                />
            </CardContent>
        </Card>
    );
}
