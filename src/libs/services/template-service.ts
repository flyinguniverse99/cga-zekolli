import type { SupabaseClient } from "@supabase/supabase-js";
import { type LegalTemplate, DEFAULT_TEMPLATES } from "../models/template";

const TEMPLATES_TABLE = "templates";

export const templateService = {
  async getTemplates(
    db: SupabaseClient,
    initializeDefaults = false,
  ): Promise<LegalTemplate[]> {
    const { data, error } = await db
      .from(TEMPLATES_TABLE)
      .select("id, name, content, description, country, isDefault");

    if (error) throw new Error(`Error fetching templates: ${error.message}`);

    if (!data?.length) {
      if (!initializeDefaults) return DEFAULT_TEMPLATES;

      await this.initializeDefaultTemplates(db);
      const { data: initializedTemplates, error: initializedError } = await db
        .from(TEMPLATES_TABLE)
        .select("id, name, content, description, country, isDefault");

      if (initializedError) {
        throw new Error(`Error loading initialized templates: ${initializedError.message}`);
      }
      if (!initializedTemplates?.length) {
        throw new Error("Default templates were not available after initialization.");
      }

      return initializedTemplates as LegalTemplate[];
    }

    return data as LegalTemplate[];
  },

  async getTemplate(db: SupabaseClient, id: string): Promise<LegalTemplate | null> {
    const { data, error } = await db
      .from(TEMPLATES_TABLE)
      .select("id, name, content, description, country, isDefault")
      .eq("id", id)
      .maybeSingle();

    if (error) throw new Error(`Error fetching template: ${error.message}`);
    return data as LegalTemplate | null;
  },

  async createTemplate(
    db: SupabaseClient,
    template: Omit<LegalTemplate, "id">,
  ): Promise<LegalTemplate> {
    const createdTemplate = { ...template, id: crypto.randomUUID() };
    const { error } = await db.from(TEMPLATES_TABLE).insert(createdTemplate);
    if (error) throw new Error(`Error creating template: ${error.message}`);
    return createdTemplate;
  },

  async updateTemplate(db: SupabaseClient, template: LegalTemplate): Promise<LegalTemplate> {
    const { id, ...data } = template;
    const { error } = await db
      .from(TEMPLATES_TABLE)
      .update(data)
      .eq("id", id);
    if (error) throw new Error(`Error updating template: ${error.message}`);
    return template;
  },

  async deleteTemplate(db: SupabaseClient, id: string): Promise<void> {
    const { error } = await db.from(TEMPLATES_TABLE).delete().eq("id", id);
    if (error) throw new Error(`Error deleting template: ${error.message}`);
  },

  async initializeDefaultTemplates(db: SupabaseClient): Promise<void> {
    const { error } = await db.from(TEMPLATES_TABLE).upsert(
      DEFAULT_TEMPLATES.map((template) => ({
        ...template,
        isDefault: template.isDefault ?? false,
        updatedAt: new Date().toISOString(),
      })),
      { onConflict: "id,region", ignoreDuplicates: true },
    );
    if (error) throw new Error(`Error initializing default templates: ${error.message}`);
  },
};
