import { handleRefresh, type RefreshResultType } from "@/lib/refresh-handler";
import { useSuspenseQuery } from "@tanstack/react-query";
import { refreshKeys } from "./query-key";

// ログインユーザー情報
export type LoginUserType = RefreshResultType['user'];

/**
 * 起動時に、リフレッシュトークンからログイン状態を復元する
 * @returns ログインユーザー情報（未ログイン・リフレッシュに失敗した場合は null）
 */
export function useRefresh() {

    return useSuspenseQuery({
        queryKey: refreshKeys.all,
        queryFn: async () => {
            try {
                const refreshResult = await handleRefresh();
                // このクエリのキャッシュはログアウトしても消えないため、アクセストークンは含めない
                return refreshResult.user;
            } catch {
                return null;
            }
        },
        // 通信が復帰するたびに、不要なリフレッシュが走るのを防ぐ
        staleTime: Infinity,
    });
}
