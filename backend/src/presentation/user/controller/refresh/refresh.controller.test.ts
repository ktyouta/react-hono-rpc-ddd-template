import { env } from "cloudflare:test";
import { ulid } from "ulid";
import { describe, expect, it } from "vitest";
import { createEnvConfig } from "../../../../config";
import { UserId } from "../../../../domain/shared";
import { RefreshToken } from "../../../../domain/user";
import app from "../../../../index";
import { userMaster } from "../../../../infrastructure/db";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "../../../../infrastructure/db/schema";

// 問い合わせると必ず失敗する D1（DB の障害を再現する）
const BROKEN_DB = { prepare() { throw new Error("D1 failure"); } };

function request(refreshToken: string | null, bindings: object = env) {
    return app.request("/api/v1/refresh", {
        method: "POST",
        headers: refreshToken ? { Cookie: `${RefreshToken.COOKIE_KEY}=${refreshToken}` } : {},
    }, bindings);
}

describe("POST /api/v1/refresh", () => {

    it("トークンが正しくユーザーが存在する場合、200とアクセストークン・ユーザー情報を返し、応答をキャッシュさせないこと", async () => {
        const now = new Date().toISOString();
        const userId = ulid();
        await drizzle(env.DB, { schema }).insert(userMaster).values({ id: userId, name: `u-${userId}`, birthday: "19900101", darkMode: true, createdAt: now, updatedAt: now });
        const refreshToken = await RefreshToken.create(UserId.of(userId), createEnvConfig(env));

        const res = await request(refreshToken.value);

        expect(res.status).toBe(200);
        expect(res.headers.get("Cache-Control")).toBe("no-store");
        expect(res.headers.get("Set-Cookie")).toContain(`${RefreshToken.COOKIE_KEY}=`);
        expect(await res.json()).toMatchObject({
            data: {
                accessToken: expect.any(String),
                user: { id: userId, name: `u-${userId}`, birthday: "19900101", darkMode: true },
            },
        });
    });

    it("Cookieにトークンがない場合、401を返すこと", async () => {
        const res = await request(null);

        expect(res.status).toBe(401);
    });

    it("トークンが不正な場合、401を返しCookieを消すこと", async () => {
        const res = await request("invalid-token");

        expect(res.status).toBe(401);
        expect(res.headers.get("Set-Cookie")).toContain("Max-Age=0");
    });

    it("DBの障害の場合、500を返しCookieを消さないこと", async () => {
        const refreshToken = await RefreshToken.create(UserId.of(ulid()), createEnvConfig(env));

        const res = await request(refreshToken.value, { ...env, DB: BROKEN_DB });

        expect(res.status).toBe(500);
        expect(res.headers.get("Set-Cookie")).toBeNull();
    });
});
