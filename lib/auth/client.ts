import { createAuthClient } from "@neondatabase/auth";
import { BetterAuthReactAdapter } from "@neondatabase/auth/react/adapters";

const authUrl = process.env.NEXT_PUBLIC_NEON_AUTH_URL || "https://missing-neon-auth-url.invalid";
export const authClient = createAuthClient(authUrl, {
  adapter: BetterAuthReactAdapter({ fetchOptions: { credentials: "include" } })
});

export async function getAdminToken(): Promise<string | null> {
  const { data, error } = await authClient.getSession();
  if (error) throw error;
  return data?.session?.token ?? null;
}
