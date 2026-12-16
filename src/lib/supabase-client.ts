const URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const STORAGE = "hanilux-supabase-session-v1";

export type Session = {
  access_token: string;
  refresh_token: string;
  expires_at?: number;
  user: { id: string; email?: string };
};

export function configReady() {
  return Boolean(URL && KEY);
}

export function readSession(): Session | null {
  try {
    const raw = localStorage.getItem(STORAGE);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

function saveSession(session: Session | null) {
  if (session) localStorage.setItem(STORAGE, JSON.stringify(session));
  else localStorage.removeItem(STORAGE);
}

async function request(path: string, token?: string, init: RequestInit = {}) {
  if (!URL || !KEY) {
    throw new Error("Preview environment is missing Supabase configuration.");
  }

  const response = await fetch(URL + path, {
    ...init,
    headers: {
      apikey: KEY,
      Authorization: "Bearer " + (token || KEY),
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = body.details || body.hint || body.msg || body.message ||
      body.error_description || body.error;
    throw new Error(
      detail || "Supabase request failed (" + response.status + ")",
    );
  }
  return body;
}

export async function signIn(email: string, password: string) {
  const data = await request(
    "/auth/v1/token?grant_type=password",
    undefined,
    {
      method: "POST",
      body: JSON.stringify({ email, password }),
    },
  );
  const session: Session = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: data.expires_at,
    user: data.user,
  };
  saveSession(session);
  return session;
}

export function signOut() {
  saveSession(null);
}

export async function getRows<T>(
  table: string,
  query: string,
  token: string,
): Promise<T[]> {
  return request("/rest/v1/" + table + "?" + query, token, {
    headers: { Accept: "application/json" },
  });
}

export async function writeRows<T>(
  table: string,
  method: "POST" | "PATCH" | "DELETE",
  token: string,
  body?: unknown,
  query?: string,
): Promise<T[]> {
  const suffix = query ? "?" + query : "";
  return request("/rest/v1/" + table + suffix, token, {
    method,
    ...(method === "DELETE" ? {} : { body: JSON.stringify(body ?? {}) }),
    headers: {
      Accept: "application/json",
      Prefer: "return=representation",
    },
  });
}

export async function checkSession(token: string) {
  return request("/auth/v1/user", token);
}
