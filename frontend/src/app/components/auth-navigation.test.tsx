import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { getAccessToken } from "@/lib/refresh-handler";
import { updateAccessToken } from "@/stores/access-token-store";
import type { LoginUserType } from "../api/refresh";
import { LoginUserProvider } from "./login-user-provider";
import { AppRouter } from "./router";
import { ThemeProvider } from "./theme-provider";

// ホーム画面・サンプル画面はテスト環境で読み込めない画像（/vite.svg）を参照しており、遷移の検証には中身が不要なためモックする
vi.mock("@/features/home/components/home-container", () => ({
    HomeContainer: () => <p>home</p>,
}));
vi.mock("@/features/sample/components/sample-container", () => ({
    SampleContainer: () => <p>sample</p>,
}));

const USER: LoginUserType = { id: "u1", name: "testuser", birthday: "19900101", darkMode: false };

function json(body: object) {
    return new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
}

function renderAt(url: string, loginUser: LoginUserType | null) {
    window.history.replaceState(null, "", url);
    render(
        <ThemeProvider>
            <BrowserRouter>
                <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
                    <LoginUserProvider loginUser={loginUser}>
                        <AppRouter />
                    </LoginUserProvider>
                </QueryClientProvider>
            </BrowserRouter>
        </ThemeProvider>
    );
}

async function login() {
    fireEvent.input(document.querySelector('input[name="name"]')!, { target: { value: "testuser" } });
    fireEvent.input(document.querySelector('input[name="password"]')!, { target: { value: "CorrectHorse1!" } });
    fireEvent.click(screen.getByRole("button", { name: "ログイン" }));
    await waitFor(() => expect(screen.queryByRole("button", { name: "ログイン" })).toBeNull());
}

describe("ログイン・ログアウト時の画面遷移", () => {

    beforeEach(() => {
        window.scrollTo = vi.fn();
        vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => {
            return String(input).endsWith("/user-login")
                ? json({ message: "ログイン成功", data: { accessToken: "token", user: USER } })
                : json({ message: "ok" });
        }));
    });

    test("ログインすると redirectTo の画面に移動すること", async () => {
        renderAt("/login?redirectTo=%2Fupdate-user", null);

        await login();

        expect(window.location.pathname).toBe("/update-user");
    });

    test("redirectTo が外部サイトの場合、ログイン後はホームに移動すること", async () => {
        renderAt("/login?redirectTo=%2F%2Fevil.example", null);
        const pushState = vi.spyOn(window.history, "pushState");

        await login();

        expect(window.location.pathname).toBe("/");
        expect(pushState.mock.calls.map((call) => call[2])).not.toContain("//evil.example");
    });

    test("自分でログアウトした場合、redirectTo を付けずにログイン画面へ移動すること", async () => {
        renderAt("/mypage", USER);

        fireEvent.click(screen.getByText("testuser"));
        fireEvent.click(screen.getByText("ログアウト"));
        await screen.findByRole("button", { name: "ログイン" });

        expect(window.location.pathname + window.location.search).toBe("/login");
    });

    test("ログアウトした場合、アクセストークンを破棄すること", async () => {
        updateAccessToken("token");
        renderAt("/mypage", USER);

        fireEvent.click(screen.getByText("testuser"));
        fireEvent.click(screen.getByText("ログアウト"));
        await screen.findByRole("button", { name: "ログイン" });

        expect(getAccessToken()).toBeNull();
    });

    test("未ログインで保護された画面を開いた場合、redirectTo を付けてログイン画面へ移動すること", async () => {
        renderAt("/mypage", null);

        await screen.findByRole("button", { name: "ログイン" });

        expect(window.location.pathname + window.location.search).toBe("/login?redirectTo=%2Fmypage");
    });
});
