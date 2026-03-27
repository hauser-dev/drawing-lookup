import { normalizeSku } from "../utils/normalizeSku";
import { getSupabaseClient } from "../lib/supabase";

export type DrawingRecord = {
  sku: string;
  title: string;
  fileName: string;
  pdfUrl: string;
};

type DrawingRow = {
  sku: string;
  title: string | null;
  file_name: string;
  file_path: string;
};

const drawingsBucket =
  process.env.EXPO_PUBLIC_SUPABASE_DRAWINGS_BUCKET ?? "drawings";
const signedUrlExpiresInSeconds = Number(
  process.env.EXPO_PUBLIC_SUPABASE_SIGNED_URL_EXPIRES_IN ?? "3600"
);
const useSignedUrls =
  (process.env.EXPO_PUBLIC_SUPABASE_USE_SIGNED_URLS ?? "true").toLowerCase() !== "false";
const useTableLookup =
  (process.env.EXPO_PUBLIC_SUPABASE_USE_TABLE_LOOKUP ?? "false").toLowerCase() === "true";

export async function searchDrawingBySku(rawSku: string): Promise<DrawingRecord | null> {
  const normalizedSku = normalizeSku(rawSku);

  if (!process.env.EXPO_PUBLIC_SUPABASE_URL || !process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY) {
    throw new Error("Supabase configuration is missing.");
  }

  if (useTableLookup) {
    let backendError: unknown = null;

    try {
      const backendMatch = await searchBackendBySku(normalizedSku);
      if (backendMatch) {
        return backendMatch;
      }
    } catch (error) {
      backendError = error;
      console.warn("Table lookup failed, trying storage fallback.", error);
    }

    const storageFallback = await searchStorageBySku(normalizedSku);
    if (storageFallback) {
      return storageFallback;
    }

    if (backendError) {
      throw backendError;
    }

    return null;
  }

  const storageFallback = await searchStorageBySku(normalizedSku);
  if (storageFallback) {
    return storageFallback;
  }

  return null;
}

async function searchBackendBySku(normalizedSku: string): Promise<DrawingRecord | null> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error("Supabase configuration is missing.");
  }

  const { data, error } = await supabase
    .from("drawings")
    .select("sku, title, file_name, file_path")
    .eq("sku", normalizedSku)
    .maybeSingle<DrawingRow>();

  if (error) {
    throw error;
  }

  if (!data) {
    return null;
  }

  const pdfUrl = await getPdfUrl(data.file_path);

  return {
    sku: data.sku,
    title: data.title ?? `${data.sku} Drawing`,
    fileName: data.file_name,
    pdfUrl
  };
}

async function getPdfUrl(filePath: string) {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error("Supabase configuration is missing.");
  }

  if (!useSignedUrls) {
    const { data } = supabase.storage.from(drawingsBucket).getPublicUrl(filePath);
    return data.publicUrl;
  }

  const { data, error } = await supabase.storage
    .from(drawingsBucket)
    .createSignedUrl(filePath, signedUrlExpiresInSeconds);

  if (error) {
    throw error;
  }

  return data.signedUrl;
}

async function searchStorageBySku(normalizedSku: string): Promise<DrawingRecord | null> {
  const pathCandidates = [`${normalizedSku}.pdf`, `${normalizedSku}.PDF`];

  for (const filePath of pathCandidates) {
    try {
      const pdfUrl = await getPdfUrl(filePath);

      return {
        sku: normalizedSku,
        title: `${normalizedSku} Drawing`,
        fileName: filePath.split("/").pop() ?? filePath,
        pdfUrl
      };
    } catch (error) {
      if (isObjectNotFoundError(error)) {
        continue;
      }
    }
  }

  return null;
}

function isObjectNotFoundError(error: unknown) {
  if (!error || typeof error !== "object" || !("message" in error)) {
    return false;
  }

  const message = String(error.message).toLowerCase();
  return message.includes("not found") || message.includes("does not exist");
}
