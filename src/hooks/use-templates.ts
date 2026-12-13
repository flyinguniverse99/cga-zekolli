"use client";

import { useState, useEffect, useCallback } from 'react';
import { useSupabase } from '@/libs/supabase/SupabaseProvider';
import { templateService } from '@/libs/services/template-service';
import { type LegalTemplate } from '@/libs/models/template';
import { toast } from "@/components/ui/toast"

export function useTemplates({ initializeDefaults = false } = {}) {
  const { db } = useSupabase();
  const [templates, setTemplates] = useState<LegalTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTemplates = useCallback(async () => {
    if (!db) return;
    setIsLoading(true);
    try {
      const fetchedTemplates = await templateService.getTemplates(db, initializeDefaults);
      setTemplates(fetchedTemplates);
      setError(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred";
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [db, initializeDefaults]);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  const addTemplate = async (template: Omit<LegalTemplate, 'id'>) => {
    if (!db) return;
    try {
      const newTemplate = await templateService.createTemplate(db, template);
      setTemplates(prev => [...prev, newTemplate]);
      toast({
        title: "Success",
        description: "Template created successfully."
      });
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "An unknown error occurred",
        variant: "destructive"
      });
    }
  };

  const updateTemplate = async (template: LegalTemplate) => {
    if (!db) return;
    try {
      await templateService.updateTemplate(db, template);
      setTemplates(prev => prev.map(t => t.id === template.id ? template : t));
      toast({
        title: "Success",
        description: "Template updated successfully."
      });
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "An unknown error occurred",
        variant: "destructive"
      });
    }
  };

  const deleteTemplate = async (id: string) => {
    if (!db) return;
    try {
      await templateService.deleteTemplate(db, id);
      setTemplates(prev => prev.filter(t => t.id !== id));
      toast({
        title: "Success",
        description: "Template deleted successfully."
      });
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "An unknown error occurred",
        variant: "destructive"
      });
    }
  };

  return { templates, isLoading, error, addTemplate, updateTemplate, deleteTemplate, refetch: fetchTemplates };
}
