/**
 * Whether outbound connections can be pinned to the DNS answer that was
 * checked. `pinned-fetch.ts` relies on undici's connector + a custom
 * `lookup`; Cloudflare Workers (workerd) supports neither, and its own
 * `fetch` resolves the name again after any check we make (DNS
 * rebinding). So on Workers these requests are refused, not downgraded.
 */
export function canPinConnections(): boolean {
  return globalThis.navigator?.userAgent !== 'Cloudflare-Workers';
}
