// Placeholder Supabase types for Safari Atlas.
//
// Safari Atlas is not yet connected to a Supabase project. When one is created,
// regenerate this file with the Supabase CLI (`supabase gen types typescript`).
// Until then this minimal, permissive schema lets the generated client compile
// without referencing any data from the previous project.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: Record<string, never>;
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
