import { env } from "cloudflare:test";
import { ulid } from "ulid";
import { describe, expect, it } from "vitest";
import { createEnvConfig } from "../../config";
import { UserId } from "../../domain/shared";
import { AccessToken } from "../../domain/user";
import app from "../../index";

// 問い合わせると必ず失敗する D1（DB の障害を再現する）
const BROKEN_DB = { prepare() { throw new Error("D1 failure"); } };

function request(authorization: string | null, bindings: object = env) {
    return app.request("/api/v1/user", {
        method: "DELETE",
        headers: authorization ? { Authorization: authorization } : {},
    }, bindings);
}

describe("authMiddleware", () => {

    it("Authorizationヘッダーがない場合、401を返すこと", async () => {
        expect((await request(null)).status).toBe(401);
    });

    it("トークンが不正な場合、401を返すこと", async () => {
        expect((await request("Bearer invalid-token")).status).toBe(401);
    });

    it("ユーザーが存在しない場合、401を返すこと", async () => {
        const accessToken = await AccessToken.create(UserId.of(ulid()), createEnvConfig(env));

        expect((await request(`Bearer ${accessToken.token}`)).status).toBe(401);
    });

    it("DBの障害の場合、500を返すこと", async () => {
        const accessToken = await AccessToken.create(UserId.of(ulid()), createEnvConfig(env));

        expect((await request(`Bearer ${accessToken.token}`, { ...env, DB: BROKEN_DB })).status).toBe(500);
    });
});
