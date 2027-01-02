import { env } from '@/config/env';
import type { AppType } from '@backend/rpc';
import { hc } from 'hono/client';

/**
 * トークンリフレッシュ専用の RPC クライアント
 * 401 時の自動リフレッシュを行わない（rpc-client.ts の rpc を使うと、refresh-handler.ts との循環参照になるため）
 */
export const refreshClient = hc<AppType>(env.API_URL, {
  init: {
    credentials: 'include',
  },
});
