import "server-only";
import { headers } from "next/headers";
import { getSessionUser } from "@/lib/auth";
import { clientIpFrom } from "./client-ip";
import type { Respondent } from "./service";

/** The signed-in Google user (any role), as a respondent identity. Never creates or upgrades a profile. */
export async function getRespondent(): Promise<Respondent> {
  const user = await getSessionUser();
  if (!user) return null;
  const meta = user.user_metadata ?? {};
  const name = (meta.full_name ?? meta.name ?? null) as string | null;
  return { id: user.id, email: user.email ?? null, name };
}

/** Client IP of the current request, for rate limiting. */
export async function getClientIp(): Promise<string> {
  return clientIpFrom(await headers());
}
