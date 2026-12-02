import { createRemoteJWKSet, jwtVerify } from "jose";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/neon";

const jwksUrl = process.env.NEON_AUTH_JWKS_URL;
const issuer = process.env.NEON_AUTH_BASE_URL;
const jwks = jwksUrl ? createRemoteJWKSet(new URL(jwksUrl)) : null;

export async function requireStaff(req: Request, allowedRoles = ["admin", "manager", "fulfilment"]) {
  const authorization = req.headers.get("authorization") || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) {
    return { error: NextResponse.json({ error: "Sign in to continue." }, { status: 401 }) } as const;
  }
  if (!jwks || !issuer) {
    return { error: NextResponse.json({ error: "Neon Auth is not configured on the server." }, { status: 503 }) } as const;
  }
  try {
    const { payload } = await jwtVerify(token, jwks, { issuer });
    if (!payload.sub) {
      return { error: NextResponse.json({ error: "Your session is invalid or expired. Sign in again." }, { status: 401 }) } as const;
    }
    const rows: any = await getDb()`select id,email,name,role from neon_auth."user" where id=${payload.sub}::uuid limit 1`;
    const user = rows[0];
    if (!user) {
      return { error: NextResponse.json({ error: "Your account could not be found." }, { status: 401 }) } as const;
    }
    if (!allowedRoles.includes(user.role)) {
      return { error: NextResponse.json({ error: "You do not have permission to access this area." }, { status: 403 }) } as const;
    }
    return {
      user: { id: user.id, email: user.email },
      profile: { role: user.role, full_name: user.name },
    } as const;
  } catch {
    return { error: NextResponse.json({ error: "Your session is invalid or expired. Sign in again." }, { status: 401 }) } as const;
  }
}
