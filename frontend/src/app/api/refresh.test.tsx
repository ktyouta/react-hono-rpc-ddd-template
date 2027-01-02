import { RefreshUnauthorizedError } from "@/lib/errors";
import { handleRefresh, type RefreshResultType } from "@/lib/refresh-handler";
import { onlineManager, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { type ReactNode, Suspense } from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { useRefresh } from "./refresh";

vi.mock("@/lib/refresh-handler", () => ({
    handleRefresh: vi.fn(),
}));

const REFRESH_RESULT: RefreshResultType = {
    accessToken: "new-token",
    user: { id: "1", name: "test", birthday: "19900101", darkMode: false },
};

describe("useRefresh", () => {

    let queryClient: QueryClient;

    function Wrapper({ children }: { children: ReactNode }) {
        return (
            <QueryClientProvider client={queryClient}>
                <Suspense fallback={null}>
                    {children}
                </Suspense>
            </QueryClientProvider>
        );
    }

    beforeEach(() => {
        vi.mocked(handleRefresh).mockReset();
        queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    });

    afterEach(() => {
        onlineManager.setOnline(true);
        vi.useRealTimers();
    });

    test("成功した場合、アクセストークンを含まないユーザー情報を返す", async () => {

        vi.mocked(handleRefresh).mockResolvedValue(REFRESH_RESULT);

        const { result } = renderHook(() => useRefresh(), { wrapper: Wrapper });

        await waitFor(() => expect(result.current?.data).toEqual(REFRESH_RESULT.user));
    });

    test.each([
        ["リフレッシュトークンが無効な場合", new RefreshUnauthorizedError()],
        ["通信エラーの場合", new TypeError("Failed to fetch")],
    ])("%s、nullを返す", async (_, error) => {

        vi.mocked(handleRefresh).mockRejectedValue(error);

        const { result } = renderHook(() => useRefresh(), { wrapper: Wrapper });

        await waitFor(() => expect(result.current?.data).toBeNull());
    });

    test("時間が経ってから通信が復帰しても、再実行しない", async () => {

        vi.useFakeTimers({ toFake: ["Date"] });
        vi.mocked(handleRefresh).mockResolvedValue(REFRESH_RESULT);

        const { result } = renderHook(() => useRefresh(), { wrapper: Wrapper });
        await waitFor(() => expect(result.current?.data).toEqual(REFRESH_RESULT.user));

        // 既定の設定なら古いとみなされる時間まで進める
        vi.setSystemTime(Date.now() + 60 * 60 * 1000);
        await act(async () => {
            onlineManager.setOnline(false);
            onlineManager.setOnline(true);
            await new Promise((resolve) => setTimeout(resolve, 0));
        });

        expect(handleRefresh).toHaveBeenCalledTimes(1);
    });
});
