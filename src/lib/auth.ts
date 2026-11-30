import { SignJWT } from "jose/jwt/sign";
import { jwtVerify } from "jose/jwt/verify";

export const ADMIN_SESSION_COOKIE = "admin_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface AdminSessionPayload {
  adminId: string;
  role: "admin";
}

function getJwtSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret) {
    throw new Error("JWT_SECRET environment variable is not configured.");
  }
  return new TextEncoder().encode(secret);
}

function constantTimeEqual(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const aBytes = encoder.encode(a);
  const bBytes = encoder.encode(b);

  if (aBytes.length !== bBytes.length) {
    // Run dummy comparison to avoid leaking length timing
    let diff = aBytes.length ^ bBytes.length;
    const maxLen = Math.max(aBytes.length, bBytes.length);
    for (let i = 0; i < maxLen; i++) {
      diff |= (aBytes[i % aBytes.length] ?? 0) ^ (bBytes[i % bBytes.length] ?? 0);
    }
    return diff === 0;
  }

  let diff = 0;
  for (let i = 0; i < aBytes.length; i++) {
    diff |= aBytes[i] ^ bBytes[i];
  }
  return diff === 0;
}

/**
 * Verifies Admin ID/Email and Password against environment variables.
 */
export function verifyAdminCredentials(
  idOrEmail: string,
  password: string
): { valid: boolean; matchedId?: string } {
  const configuredId = process.env.ADMIN_ID?.trim();
  const configuredEmail = process.env.ADMIN_EMAIL?.trim();
  const configuredPassword = process.env.ADMIN_PASSWORD;

  if ((!configuredId && !configuredEmail) || !configuredPassword) {
    console.error(
      "[Auth Error]: ADMIN_ID (or ADMIN_EMAIL) and ADMIN_PASSWORD must be configured."
    );
    return { valid: false };
  }

  const normalizedInput = idOrEmail.trim().toLowerCase();
  const idMatches =
    !!configuredId && constantTimeEqual(normalizedInput, configuredId.toLowerCase());
  const emailMatches =
    !!configuredEmail &&
    constantTimeEqual(normalizedInput, configuredEmail.toLowerCase());
  const passwordMatches = constantTimeEqual(password, configuredPassword);

  if ((idMatches || emailMatches) && passwordMatches) {
    return { valid: true, matchedId: configuredId || configuredEmail || idOrEmail.trim() };
  }

  return { valid: false };
}

/**
 * Signs an HTTP-only session JWT using jose (Edge and Node compatible).
 */
export async function createSessionToken(adminId: string): Promise<string> {
  const secretKey = getJwtSecretKey();
  return new SignJWT({ sub: adminId, role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(secretKey);
}

/**
 * Verifies an HTTP-only session JWT and returns the admin payload or null.
 */
export async function verifySessionToken(
  token: string | undefined | null
): Promise<AdminSessionPayload | null> {
  if (!token) return null;

  const secret = process.env.JWT_SECRET?.trim();
  if (!secret) return null;

  try {
    const secretKey = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ["HS256"],
    });

    if (typeof payload.sub !== "string" || payload.role !== "admin") {
      return null;
    }

    return {
      adminId: payload.sub,
      role: "admin",
    };
  } catch {
    return null;
  }
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  };
}
