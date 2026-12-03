import { createAuthClient } from "@neondatabase/auth";
import { BetterAuthReactAdapter } from "@neondatabase/auth/react/adapters";

const authUrl = process.env.NEXT_PUBLIC_NEON_AUTH_URL || "https://ep-raspy-tooth-binp19j6.neonauth.c-5.ap-southeast-1.aws.neon.tech/neondb/auth";
export const authClient = createAuthClient(authUrl, {
  adapter: BetterAuthReactAdapter({ fetchOptions: { credentials: "include" } })
});

export async function getAdminToken(): Promise<string | null> {
  // Neon Managed Auth exposes the API JWT on the session returned by getSession().
  const { data, error } = await authClient.getSession();
  if (error) throw error;
  return data?.session?.token ?? null;
}
