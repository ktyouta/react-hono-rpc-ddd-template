import { refreshKeys } from "@/app/api/query-key";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { type ReactNode } from "react";
import { beforeEach, describe, expect, test } from "vitest";
import { useClearSessionCache } from "../use-clear-session-cache";

describe("useClearSessionCache", () => {

    let queryClient: QueryClient;

    function createWrapper() {
        return function Wrapper({ children }: { children: ReactNode }) {
            return (
                <QueryClientProvider client={queryClient}>
                    {children}
                </QueryClientProvider>
            );
        };
    }

    beforeEach(() => {
        queryClient = new QueryClient();
    });

    test("ログイン状態の復元以外のキャッシュが除去される", () => {

        queryClient.setQueryData(["sample", "list"], [{ id: 1 }]);
        queryClient.setQueryData(["health"], { status: "healthy" });

        const { result } = renderHook(() => useClearSessionCache(), { wrapper: createWrapper() });

        act(() => {
            result.current.clearSessionCache();
        });

        expect(queryClient.getQueryData(["sample", "list"])).toBeUndefined();
        expect(queryClient.getQueryData(["health"])).toBeUndefined();
    });

    test("ログイン状態の復元（refresh）のキャッシュは残る", () => {

        queryClient.setQueryData(refreshKeys.all, { id: "1" });

        const { result } = renderHook(() => useClearSessionCache(), { wrapper: createWrapper() });

        act(() => {
            result.current.clearSessionCache();
        });

        expect(queryClient.getQueryData(refreshKeys.all)).toEqual({ id: "1" });
    });
});
