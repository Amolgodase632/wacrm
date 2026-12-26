import { describe, expect, it, vi } from 'vitest';
import { CRON_PATHS, runCronRoutes } from './cron';

const env = {
  AUTOMATION_CRON_SECRET: 's',
  NEXT_PUBLIC_SITE_URL: 'https://crm.example.com',
};

describe('runCronRoutes', () => {
  it('calls both routes with the secret', async () => {
    const seen: [string, string | null][] = [];
    await runCronRoutes(env, async (req) => {
      seen.push([req.url, req.headers.get('x-cron-secret')]);
      return new Response('ok');
    });
    expect(seen).toEqual(
      CRON_PATHS.map((p) => [`https://crm.example.com${p}`, 's'])
    );
  });

  it('runs the second route when the first fails, then rejects', async () => {
    const handle = vi.fn(
      async (req: Request) =>
        new Response(null, {
          status: req.url.includes('automations') ? 500 : 200,
        })
    );
    await expect(runCronRoutes(env, handle)).rejects.toThrow(
      '/api/automations/cron responded 500'
    );
    expect(handle).toHaveBeenCalledTimes(2);
  });

  it('calls nothing without a secret', async () => {
    const handle = vi.fn();
    await expect(runCronRoutes({}, handle)).rejects.toThrow(
      'AUTOMATION_CRON_SECRET'
    );
    expect(handle).not.toHaveBeenCalled();
  });
});
