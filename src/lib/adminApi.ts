export const DEFAULT_API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://dwifxrrmlyd9yumxeexzqot9.204.44.71.176.sslip.io";

export function getApiBase(): string {
  return DEFAULT_API_URL;
}

export function getAdminToken(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("draftleaf_admin_token") || "";
}

export async function adminFetch<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAdminToken();
  const base = getApiBase().replace(/\/$/, "");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${base}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}
