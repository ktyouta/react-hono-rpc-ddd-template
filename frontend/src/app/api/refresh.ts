import { RefreshUnauthorizedError } from "@/lib/errors";
import { handleRefresh, type RefreshResultType } from "@/lib/refresh-handler";
import { useSuspenseQuery } from "@tanstack/react-query";
import { refreshKeys } from "./query-key";

// ログインユーザー情報
export type LoginUserType = RefreshResultType['user'];

/**
 * 起動時に、リフレッシュトークンからログイン状態を復元する
 * 通信エラー・サーバーエラーの場合はログイン状態が分からないため、エラーを投げてエラー画面を表示させる
 * @returns ログインユーザー情報（未ログインの場合は null）
 */
export function useRefresh() {

    return useSuspenseQuery({
        queryKey: refreshKeys.all,
        queryFn: async () => {
            try {
                const refreshResult = await handleRefresh();
                // このクエリのキャッシュはログアウトしても消えないため、アクセストークンは含めない
                return refreshResult.user;
            } catch (err) {
                if (err instanceof RefreshUnauthorizedError) {
                    return null;
                }
                throw err;
            }
        },
        // 通信が復帰するたびに、不要なリフレッシュが走るのを防ぐ
        staleTime: Infinity,
        // オフラインでも実行し、通信エラーとして画面に伝える（既定では、通信が戻るまで読み込み中のままになるため）
        networkMode: 'always',
    });
}
