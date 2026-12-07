"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Star,
  MapPin,
  MessageSquare,
  Eye,
  History,
  Save,
  Loader2,
  CheckCircle,
  FileText,
} from "lucide-react";
import { useSupabase } from "@/libs/supabase/SupabaseProvider";
import { toast } from "@/components/ui/toast";

interface Profile {
  id: string;
  name: string;
  profileUrl: string;
  reviewCount?: number;
  rating?: number;
  location?: string;
  notes?: string;
}

interface ClientProfileCardProps {
  profile: Profile;
  isMyClient: boolean;
  region: string;
}

export function ClientProfileCard({ profile, isMyClient, region }: ClientProfileCardProps) {
  const { db } = useSupabase();
  const [notes, setNotes] = useState(profile.notes || "");
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const handleSaveNotes = async () => {
    if (!db) return;
    setIsSaving(true);
    try {
      const { error } = await db
        .from("googleProfiles")
        .update({ notes })
        .eq("id", profile.id);
      if (error) throw error;
      setJustSaved(true);
      toast({
        title: "Notizen gespeichert",
        description: `Notizen für ${profile.name} wurden aktualisiert.`,
      });
      setTimeout(() => {
        setJustSaved(false);
        setIsEditing(false);
      }, 2000);
    } catch (error) {
      console.error("Error saving notes:", error);
      toast({
        title: "Fehler",
        description: "Notizen konnten nicht gespeichert werden.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card key={profile.id} className="flex flex-col bg-gray-800 border-gray-700">
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg text-white">{profile.name}</CardTitle>
          <div className="flex items-center gap-2">
            {profile.notes && (
              <span title="Hat Notizen">
                <FileText className="h-4 w-4 text-cyan-400" aria-hidden="true" />
              </span>
            )}
            {isMyClient && <Badge variant="secondary">Mein Kunde</Badge>}
          </div>
        </div>
        <a
          href={profile.profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-cyan-500 hover:underline truncate"
        >
          Auf Google ansehen
        </a>
      </CardHeader>
      <CardContent className="flex-grow space-y-3">
        <div className="text-sm text-gray-400 flex items-center">
          <MapPin className="w-4 h-4 mr-2" />
          {profile.location || "Kein Standort"}
        </div>
        <div className="flex justify-between text-sm">
          <span className="flex items-center text-gray-400">
            <Star className="w-4 h-4 mr-1 text-yellow-400" />{" "}
            {profile.rating || "N/A"}
          </span>
          <span className="flex items-center text-gray-400">
            <MessageSquare className="w-4 h-4 mr-1" />{" "}
            {profile.reviewCount || 0} Bewertungen
          </span>
        </div>
        {isMyClient && (
          <div className="pt-4">
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Kundennotizen hinzufügen..."
              className="bg-gray-700 border-gray-600 text-white"
              onFocus={() => setIsEditing(true)}
            />
            {isEditing && (
              <div className="flex justify-end mt-2">
                <Button onClick={handleSaveNotes} disabled={isSaving || justSaved} size="sm">
                  {isSaving ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : justSaved ? (
                    <CheckCircle className="mr-2 h-4 w-4" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  {isSaving ? "Speichern..." : justSaved ? "Gespeichert!" : "Speichern"}
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
      <div className="p-4 border-t border-gray-700 mt-auto flex gap-2">
        {isMyClient ? (
          <>
            <Button asChild variant="outline" size="sm" className="flex-1">
              <Link href={`/${region}/queue?search=${profile.name}`}>
                <Eye className="w-4 h-4 mr-2" />
                Warteschlange
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="flex-1">
              <Link href={`/${region}/history?profile=${profile.id}`}>
                <History className="w-4 h-4 mr-2" />
                Verlauf
              </Link>
            </Button>
          </>
        ) : (
          <div className="text-xs text-gray-500 italic p-2 w-full text-center">
            Dies ist nicht Ihr Kunde.
          </div>
        )}
      </div>
    </Card>
  );
}
