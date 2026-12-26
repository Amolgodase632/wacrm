/** The routes a Cloudflare Cron Trigger drives (see `cloudflare/worker.ts`). */
export const CRON_PATHS = ['/api/automations/cron', '/api/flows/cron'] as const;

export interface CronEnv {
  AUTOMATION_CRON_SECRET?: string;
  NEXT_PUBLIC_SITE_URL?: string;
}

/**
 * Call every cron route in-process. One failing route doesn't stop the
 * others; any failure rejects so the run shows as failed in Cloudflare.
 */
export async function runCronRoutes(
  env: CronEnv,
  handle: (request: Request) => Promise<Response>
): Promise<void> {
  const secret = env.AUTOMATION_CRON_SECRET;
  if (!secret) throw new Error('AUTOMATION_CRON_SECRET is not set');
  const origin = env.NEXT_PUBLIC_SITE_URL || 'https://wacrm.internal';

  const results = await Promise.allSettled(
    CRON_PATHS.map(async (path) => {
      const res = await handle(
        new Request(new URL(path, origin), {
          headers: { 'x-cron-secret': secret },
        })
      );
      if (!res.ok) throw new Error(`${path} responded ${res.status}`);
    })
  );

  const failed = results.flatMap((r) =>
    r.status === 'rejected' ? [String(r.reason)] : []
  );
  if (failed.length > 0) throw new Error(`Cron failed: ${failed.join('; ')}`);
}
