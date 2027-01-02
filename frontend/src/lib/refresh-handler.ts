import { ConnectionError, RefreshUnauthorizedError } from '@/lib/errors';
import { refreshClient } from '@/lib/refresh-client';
import { accessTokenRef, resetAccessToken, resetLogin, updateAccessToken } from '@/stores/access-token-store';
import type { InferResponseType } from 'hono/client';

const endpoint = refreshClient.api.v1.refresh.$post;

// リフレッシュ結果（アクセストークンとユーザー情報）
export type RefreshResultType = InferResponseType<typeof endpoint, 200>['data'];

type QueueItem = {
  resolve: (refreshResult: RefreshResultType) => void;
  reject: (reason?: unknown) => void;
};

let isRefreshing = false;
let queue: QueueItem[] = [];

/**
 * リフレッシュ完了を待つ
 * 既にリフレッシュ中の場合、キューに追加して完了を待機する
 */
function waitForRefresh(): Promise<RefreshResultType> {
  return new Promise((resolve, reject) => {
    queue.push({ resolve, reject });
  });
}

/**
 * キューに溜まったリクエストを解決する
 */
function resolveQueue(refreshResult: RefreshResultType): void {
  const currentQueue = [...queue];
  queue = [];
  currentQueue.forEach(cb => cb.resolve(refreshResult));
}

/**
 * キューに溜まったリクエストを拒否する
 */
function rejectQueue(error: unknown): void {
  const currentQueue = [...queue];
  queue = [];
  currentQueue.forEach(cb => cb.reject(error));
}

/**
 * リフレッシュ API にリクエストを送る
 * @returns レスポンス（エラーのステータスを含む）
 * @throws {ConnectionError} サーバーに接続できない場合
 */
async function sendRefreshRequest() {
  try {
    return await endpoint();
  } catch {
    throw new ConnectionError();
  }
}

/**
 * リフレッシュ API を呼び出す
 * @returns リフレッシュ結果
 * @throws {RefreshUnauthorizedError} リフレッシュトークンが無効な場合（401）
 * @throws {ConnectionError} サーバーに接続できない場合
 * @throws {Error} サーバーエラーの場合
 */
async function requestRefresh(): Promise<RefreshResultType> {
  const res = await sendRefreshRequest();

  if (!res.ok) {
    if (res.status === 401) {
      throw new RefreshUnauthorizedError();
    }
    throw new Error('トークンの更新に失敗しました。');
  }

  const body = await res.json();
  return body.data;
}

/**
 * トークンリフレッシュを実行し、新しいアクセストークンとユーザー情報を返す
 * 同時に複数のリフレッシュが走らないようキューイングで制御する
 * @returns リフレッシュ結果
 * @throws {RefreshUnauthorizedError} リフレッシュトークンが無効な場合（ログイン情報を消し、ログイン画面に遷移する）
 * @throws {ConnectionError} サーバーに接続できない場合（ログイン情報は残す）
 * @throws {Error} サーバーエラーの場合（ログイン情報は残す）
 */
export async function handleRefresh(): Promise<RefreshResultType> {
  if (isRefreshing) {
    return waitForRefresh();
  }

  isRefreshing = true;
  try {
    const refreshResult = await requestRefresh();
    updateAccessToken(refreshResult.accessToken);
    resolveQueue(refreshResult);

    return refreshResult;
  } catch (err) {
    // 通信エラー等ではリフレッシュトークンが有効なまま残るため、無効な場合だけログイン情報を消す
    if (err instanceof RefreshUnauthorizedError) {
      resetAccessToken();
      resetLogin();
    }
    rejectQueue(err);

    throw err;
  } finally {
    isRefreshing = false;
  }
}

/**
 * 現在のアクセストークンを取得する
 */
export function getAccessToken(): string | null {
  return accessTokenRef;
}
