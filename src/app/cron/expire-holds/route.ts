import { fail, ok, serverError } from "@/lib/api";
import { sweepExpiredHolds } from "@/lib/waitlist";

export const dynamic = "force-dynamic";

/**
 * Called by the schedules in vercel.json, which send CRON_SECRET as a bearer
 * token. It passes on held seats nobody claimed, so an event nobody opens still
 * moves along. It is not part of the public API, so openapi.json leaves it out.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return fail(401, "unauthenticated", "Only the scheduler can run this.");
  }
  try {
    return ok({ released: await sweepExpiredHolds() });
  } catch (error) {
    return serverError("GET /cron/expire-holds", error);
  }
}
