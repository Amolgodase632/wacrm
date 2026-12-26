// Worker entry: OpenNext's generated `fetch`, plus the Cron Trigger.
// `.open-next/worker.js` exists only after `npm run cf:build`.
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import openNext from '../.open-next/worker.js';
import { runCronRoutes, type CronEnv } from '../src/lib/cloudflare/cron';

interface Context {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

const worker = {
  fetch: openNext.fetch,

  async scheduled(_controller: unknown, env: CronEnv, ctx: Context) {
    await runCronRoutes(env, (request) => openNext.fetch(request, env, ctx));
  },
};

export default worker;
