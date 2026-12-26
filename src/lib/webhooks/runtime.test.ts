import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { pinnedFetch, PinnedFetchUnsupportedError } from './pinned-fetch';
import { dispatchWebhookEvent } from './deliver';
import { canPinConnections } from './runtime';

const onWorkers = () =>
  vi.stubGlobal('navigator', { userAgent: 'Cloudflare-Workers' });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('outbound requests on Cloudflare Workers', () => {
  it('pins connections on Node', () => {
    expect(canPinConnections()).toBe(true);
  });

  it('pinnedFetch fails closed', async () => {
    onWorkers();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const spy = vi.spyOn(globalThis, 'fetch');
    await expect(
      pinnedFetch('https://example.com/', { redirect: 'manual' })
    ).rejects.toBeInstanceOf(PinnedFetchUnsupportedError);
    expect(spy).not.toHaveBeenCalled();
  });

  it('webhook delivery is skipped without counting a failure', async () => {
    onWorkers();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const rpc = vi.fn();
    const builder = {
      select: () => builder,
      eq: () => builder,
      contains: () =>
        Promise.resolve({
          data: [{ id: 'ep1', url: 'https://example.com/', secret: 'x' }],
          error: null,
        }),
    };
    const db = { from: () => builder, rpc } as unknown as SupabaseClient;
    await dispatchWebhookEvent(db, 'acct', 'message.received', {});
    expect(rpc).not.toHaveBeenCalled();
  });
});
