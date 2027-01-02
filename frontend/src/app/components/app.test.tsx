import type { RefreshResultType } from "@/lib/refresh-handler";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

const { handleRefresh } = vi.hoisted(() => ({ handleRefresh: vi.fn() }));

vi.mock("@/lib/refresh-handler", () => ({ handleRefresh }));
vi.mock("./router", () => ({
    AppRouter: () => <div>アプリの画面</div>,
}));

const REFRESH_RESULT: RefreshResultType = {
    accessToken: "new-token",
    user: { id: "1", name: "test", birthday: "19900101", darkMode: false },
};

describe("App", () => {

    beforeEach(() => {
        // App のクエリキャッシュはモジュールに1つのため、テストごとに読み込み直す
        vi.resetModules();
        handleRefresh.mockReset();
        vi.spyOn(console, "error").mockImplementation(() => undefined);
        window.history.replaceState(null, "", "/mypage");
    });

    afterEach(() => {
        vi.restoreAllMocks();
        window.history.replaceState(null, "", "/");
    });

    test("起動時のリフレッシュが通信エラーの場合、通信エラー画面を表示し、再試行に成功すると元のURLのまま画面を表示する", async () => {

        // エラークラスは、App と同じ読み込みのものを使わないと instanceof で一致しない
        const { ConnectionError } = await import("@/lib/errors");
        const { App } = await import("./app");
        handleRefresh.mockRejectedValueOnce(new ConnectionError());
        handleRefresh.mockResolvedValueOnce(REFRESH_RESULT);

        render(<App />);

        expect(await screen.findByText("通信エラーが発生しました")).toBeInTheDocument();
        expect(screen.queryByText("アプリの画面")).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "再試行" }));

        expect(await screen.findByText("アプリの画面")).toBeInTheDocument();
        expect(handleRefresh).toHaveBeenCalledTimes(2);
        expect(window.location.pathname).toBe("/mypage");
    });

    test("起動時のリフレッシュが通信エラー以外で失敗した場合、エラー画面を表示する", async () => {

        const { App } = await import("./app");
        handleRefresh.mockRejectedValue(new Error("トークンの更新に失敗しました。"));

        render(<App />);

        expect(await screen.findByText("エラーが発生しました")).toBeInTheDocument();
        expect(screen.queryByText("通信エラーが発生しました")).not.toBeInTheDocument();
    });
});
