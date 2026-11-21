import { createClient, SupabaseClient } from "@supabase/supabase-js";

export const DEFAULT_ANON_KEY = "sb_publishable_8pHX6UdKXRnquqewvJmUVA_iPOjgUDl";

export function getSupabaseCredentials(): { url: string; key: string } {
  const localUrl = typeof window !== "undefined" ? localStorage.getItem("ag_supabase_url") : null;
  const localKey = typeof window !== "undefined" ? localStorage.getItem("ag_supabase_anon_key") : null;

  const envUrl = (import.meta as any).env?.VITE_SUPABASE_URL || "";
  const envKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || "";

  const url = (localUrl || envUrl || "").trim();
  const key = (localKey || envKey || DEFAULT_ANON_KEY).trim();

  return { url, key };
}

export function saveSupabaseCredentials(url: string, key?: string) {
  if (typeof window !== "undefined") {
    if (url) {
      localStorage.setItem("ag_supabase_url", url.trim());
    } else {
      localStorage.removeItem("ag_supabase_url");
    }
    if (key) {
      localStorage.setItem("ag_supabase_anon_key", key.trim());
    }
  }
  _cachedClient = null; // Reset cache so new client is instantiated
}

let _cachedClient: SupabaseClient | null = null;
let _cachedUrl = "";
let _cachedKey = "";

export function getSupabaseClient(): SupabaseClient | null {
  const { url, key } = getSupabaseCredentials();

  if (!url || !url.startsWith("http")) {
    return null;
  }

  if (_cachedClient && _cachedUrl === url && _cachedKey === key) {
    return _cachedClient;
  }

  try {
    _cachedClient = createClient(url, key, {
      auth: { persistSession: true },
    });
    _cachedUrl = url;
    _cachedKey = key;
    return _cachedClient;
  } catch (err) {
    console.warn("Could not create Supabase client:", err);
    return null;
  }
}

export async function testSupabaseConnection(customUrl?: string, customKey?: string): Promise<{ success: boolean; message: string }> {
  const url = customUrl !== undefined ? customUrl.trim() : getSupabaseCredentials().url;
  const key = customKey !== undefined ? customKey.trim() : getSupabaseCredentials().key;

  if (!url || !url.startsWith("http")) {
    return { success: false, message: "Supabase Project URL is missing or does not start with https://" };
  }

  try {
    const client = createClient(url, key);
    // Attempt a light query
    const { error } = await client.from("projects").select("id").limit(1);
    if (error) {
      // If table doesn't exist yet, it's still connected to Supabase!
      if (error.code === "42P01" || error.message?.includes("relation") || error.message?.includes("does not exist")) {
        return {
          success: true,
          message: "Connected to Supabase! (Note: Tables are not created yet. Run the SQL schema to initialize them).",
        };
      }
      return { success: false, message: `Supabase returned error: ${error.message}` };
    }
    return { success: true, message: "Successfully connected to Supabase and verified tables!" };
  } catch (e: any) {
    return { success: false, message: e?.message || "Failed to connect to Supabase." };
  }
}
