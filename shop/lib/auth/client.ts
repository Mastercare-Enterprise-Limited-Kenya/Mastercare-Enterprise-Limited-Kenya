import { createAuthClient } from "@neon/auth";

export const authClient = createAuthClient(process.env.NEXT_PUBLIC_NEON_AUTH_URL!);
