import { createAuthClient } from "@neondatabase/auth";

const authUrl = process.env.NEXT_PUBLIC_NEON_AUTH_URL || "https://ep-raspy-tooth-binp19j6.neonauth.c-5.ap-southeast-1.aws.neon.tech/neondb/auth";
export const authClient = createAuthClient(authUrl);
