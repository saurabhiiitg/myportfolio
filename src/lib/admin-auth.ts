import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getSupabaseAdmin } from "./supabase-server";

const COOKIE_NAME = "portfolio_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const DEFAULT_ADMIN_CODE = "saurabh-admin-2026";

export async function getAdminSecretCode(): Promise<string | null> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("portfolio_settings")
        .select("admin_secret_code")
        .eq("id", 1)
        .maybeSingle();

      if (!error) {
        if (data?.admin_secret_code?.trim()) {
          return data.admin_secret_code.trim();
        }
        const seedCode =
          process.env.ADMIN_SECRET_CODE?.trim() || DEFAULT_ADMIN_CODE;
        await supabase.from("portfolio_settings").upsert(
          {
            id: 1,
            hidden_sections: [],
            admin_secret_code: seedCode,
          },
          { onConflict: "id" }
        );
        return seedCode;
      }
    } catch {
      // Fall back to env if Supabase query fails
    }
  }

  const envCode = process.env.ADMIN_SECRET_CODE?.trim();
  return envCode && envCode.length > 0 ? envCode : null;
}

function signPayload(payload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

export async function verifySecretCode(input: string): Promise<boolean> {
  const expected = await getAdminSecretCode();
  if (!expected) return false;
  const a = Buffer.from(input.trim(), "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function createAdminSessionToken(): Promise<string | null> {
  const secret = await getAdminSecretCode();
  if (!secret) return null;
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const payload = `admin:${expiresAt}`;
  const sig = signPayload(payload, secret);
  return `${payload}.${sig}`;
}

export async function verifyAdminSessionToken(
  token: string | undefined
): Promise<boolean> {
  const secret = await getAdminSecretCode();
  if (!secret || !token) return false;

  const dotIdx = token.lastIndexOf(".");
  if (dotIdx <= 0) return false;

  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  const expectedSig = signPayload(payload, secret);

  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return false;
  }

  const parts = payload.split(":");
  if (parts.length !== 2 || parts[0] !== "admin") return false;
  const expiresAt = Number(parts[1]);
  return Number.isFinite(expiresAt) && expiresAt > Date.now();
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}

export const ADMIN_COOKIE_NAME = COOKIE_NAME;
export const ADMIN_COOKIE_MAX_AGE = Math.floor(SESSION_TTL_MS / 1000);
