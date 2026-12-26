import { defineCloudflareConfig } from '@opennextjs/cloudflare';

// No incremental cache: every page is dynamic / no-store, so no R2 bucket.
export default defineCloudflareConfig();
