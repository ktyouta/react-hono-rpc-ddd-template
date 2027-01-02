import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { env, SELF } from "cloudflare:test";
import { ulid } from "ulid";
import { describe, expect, it } from "vitest";
import { createEnvConfig } from "../../../../config";
import { AccessToken } from "../../../../domain/user";
import { UserId } from "../../../../domain/shared";
import { userLoginMaster, userMaster } from "../../../../infrastructure/db";
import * as schema from "../../../../infrastructure/db/schema";

describe("PATCH /api/v1/user", () => {

    it("認証済みユーザー本人のみが更新され、他ユーザーには影響しないこと（IDOR対策）", async () => {
        const db = drizzle(env.DB, { schema });
        const now = new Date().toISOString();

        const authenticatedUserId = ulid();
        const otherUserId = ulid();

        await db.insert(userMaster).values([
            { id: authenticatedUserId, name: `u-${authenticatedUserId}`, birthday: "19900101", createdAt: now, updatedAt: now },
            { id: otherUserId, name: `u-${otherUserId}`, birthday: "19900101", createdAt: now, updatedAt: now },
        ]);

        // ユーザーは必ずログイン情報とともに登録される
        await db.insert(userLoginMaster).values([
            { id: ulid(), userId: authenticatedUserId, loginId: `u-${authenticatedUserId}`, passwordHash: "hashed", salt: "salt", createdAt: now, updatedAt: now },
            { id: ulid(), userId: otherUserId, loginId: `u-${otherUserId}`, passwordHash: "hashed", salt: "salt", createdAt: now, updatedAt: now },
        ]);

        const config = createEnvConfig(env);
        const accessToken = await AccessToken.create(UserId.of(authenticatedUserId), config);

        const res = await SELF.fetch("http://localhost/api/v1/user", {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken.token}`,
            },
            body: JSON.stringify({ name: "RenamedByAttacker", birthday: "20000101" }),
        });

        expect(res.status).toBe(200);
        // リフレッシュトークンを Cookie で返すため、応答をキャッシュさせない
        expect(res.headers.get("Cache-Control")).toBe("no-store");

        const [authenticatedUserRow] = await db.select().from(userMaster).where(eq(userMaster.id, authenticatedUserId));
        const [otherUserRow] = await db.select().from(userMaster).where(eq(userMaster.id, otherUserId));

        expect(authenticatedUserRow.name).toBe("RenamedByAttacker");
        expect(otherUserRow.name).toBe(`u-${otherUserId}`);
    });
});
