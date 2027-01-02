import { ConnectionError, RefreshUnauthorizedError } from "@/lib/errors";
import { handleRefresh, type RefreshResultType } from "@/lib/refresh-handler";
import { onlineManager, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { type ReactNode, Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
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
    const onError = vi.fn();

    function Wrapper({ children }: { children: ReactNode }) {
        return (
            <QueryClientProvider client={queryClient}>
                <ErrorBoundary fallback={null} onError={onError}>
                    <Suspense fallback={null}>
                        {children}
                    </Suspense>
                </ErrorBoundary>
            </QueryClientProvider>
        );
    }

    beforeEach(() => {
        vi.mocked(handleRefresh).mockReset();
        onError.mockReset();
        queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    });

    afterEach(() => {
        onlineManager.setOnline(true);
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    test("成功した場合、アクセストークンを含まないユーザー情報を返す", async () => {

        vi.mocked(handleRefresh).mockResolvedValue(REFRESH_RESULT);

        const { result } = renderHook(() => useRefresh(), { wrapper: Wrapper });

        await waitFor(() => expect(result.current?.data).toEqual(REFRESH_RESULT.user));
    });

    test("リフレッシュトークンが無効な場合、nullを返す", async () => {

        vi.mocked(handleRefresh).mockRejectedValue(new RefreshUnauthorizedError());

        const { result } = renderHook(() => useRefresh(), { wrapper: Wrapper });

        await waitFor(() => expect(result.current?.data).toBeNull());
        expect(onError).not.toHaveBeenCalled();
    });

    test.each([
        ["通信エラーの場合", new ConnectionError()],
        ["サーバーエラーの場合", new Error("トークンの更新に失敗しました。")],
    ])("%s、エラーをそのまま投げる", async (_, error) => {

        vi.spyOn(console, "error").mockImplementation(() => undefined);
        vi.mocked(handleRefresh).mockRejectedValue(error);

        renderHook(() => useRefresh(), { wrapper: Wrapper });

        await waitFor(() => expect(onError).toHaveBeenCalled());
        expect(onError.mock.calls[0][0]).toBe(error);
    });

    test("オフラインで起動した場合も、通信の復帰を待たずに実行する", async () => {

        vi.spyOn(console, "error").mockImplementation(() => undefined);
        onlineManager.setOnline(false);
        vi.mocked(handleRefresh).mockRejectedValue(new ConnectionError());

        renderHook(() => useRefresh(), { wrapper: Wrapper });

        await waitFor(() => expect(onError).toHaveBeenCalled());
        expect(handleRefresh).toHaveBeenCalledTimes(1);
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
