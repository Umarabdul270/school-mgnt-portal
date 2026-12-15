/**
 * Minimal Supabase Storage REST client (no SDK dependency).
 * Used for private document uploads: application docs, CVs, photos.
 * Requires SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY (production-scoped env).
 */

const BUCKET = "school-docs";

function storageConfig(): { base: string; headers: Record<string, string> } {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Storage is not configured (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY missing).",
    );
  }
  return {
    base: `${url.replace(/\/$/, "")}/storage/v1`,
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/octet-stream",
      "x-upsert": "true",
    },
  };
}

/** Ensure the private bucket exists (idempotent; safe to call per upload). */
async function ensureBucket(): Promise<void> {
  const { base, headers } = storageConfig();
  const res = await fetch(`${base}/bucket/${BUCKET}`, { method: "GET", headers });
  if (res.ok) return;
  await fetch(`${base}/bucket`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ id: BUCKET, name: "School documents", public: false }),
  });
}

/**
 * Upload a file and return its storage path (relative to the bucket).
 * `folder` groups files (e.g. "applications", "recruitment", "students").
 */
export async function uploadDocument(
  folder: string,
  file: File,
): Promise<string> {
  await ensureBucket();
  const { base, headers } = storageConfig();
  const ext = file.name.includes(".")
    ? file.name.slice(file.name.lastIndexOf(".")).toLowerCase()
    : "";
  const path = `${folder}/${crypto.randomUUID()}${ext}`;
  const bytes = Buffer.from(await file.arrayBuffer());
  const res = await fetch(`${base}/object/${BUCKET}/${path}`, {
    method: "POST",
    headers,
    body: new Uint8Array(bytes),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Upload failed (${res.status}): ${text.slice(0, 200)}`);
  }
  return path;
}

/** Create a short-lived signed URL so authorised staff can view a file. */
export async function signedUrl(
  path: string,
  expiresInSec = 3600,
): Promise<string | null> {
  try {
    const { base, headers } = storageConfig();
    const res = await fetch(
      `${base}/object/sign/${BUCKET}/${path}?expiresIn=${expiresInSec}`,
      {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify(""),
      },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { signedURL?: string };
    if (!data.signedURL) return null;
    const url = data.signedURL.startsWith("http")
      ? data.signedURL
      : `${new URL(base).origin}${data.signedURL}`;
    return url;
  } catch {
    return null;
  }
}
