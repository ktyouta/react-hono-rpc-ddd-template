import { Hono } from "hono";
import { getCookie, setCookie } from "hono/cookie";
import { VerifyUsecase } from "../../../../application";
import { API_ENDPOINT, HTTP_STATUS } from "../../../../constant";
import { Cookie, RefreshToken } from "../../../../domain";
import { GetUserProfileRepository } from "../../../../infrastructure";
import type { AppEnv } from "../../../../types";


/**
 * 認証チェック
 * @route GET /api/v1/verify
 */
const verify = new Hono<AppEnv>().get(
    API_ENDPOINT.VERIFY,
    async (c) => {
        const config = c.get('envConfig');
        try {
            const db = c.get('db');
            const repository = new GetUserProfileRepository(db);
            const usecase = new VerifyUsecase(repository, config);
            const cookie = new Cookie(getCookie(c));
            const refreshToken = RefreshToken.get(cookie, config);

            const result = await usecase.execute({ refreshToken });

            if (result.isErr()) {
                const logMessage = result.error.type === "INVALID_TOKEN"
                    ? "リフレッシュトークンが無効です"
                    : result.error.type === "USER_NOT_FOUND"
                        ? "ユーザーが見つかりません"
                        : "リフレッシュトークンの絶対期限切れ";
                console.warn(`verify failed: ${logMessage}`);
                setCookie(c, RefreshToken.COOKIE_KEY, "", RefreshToken.getCookieClearOption(config));
                return c.json({ message: "認証失敗" }, HTTP_STATUS.UNAUTHORIZED);
            }

            return c.json({
                message: "認証成功",
                data: {
                    accessToken: result.value.value.accessToken,
                    userInfo: {
                        id: result.value.value.user.id,
                        name: result.value.value.user.name,
                        birthday: result.value.value.user.birthday,
                        darkMode: result.value.value.user.darkMode,
                    },
                },
            }, 200);
        } catch (e) {
            console.warn(`Verify failed: ${e}`);

            setCookie(c, RefreshToken.COOKIE_KEY, "", RefreshToken.getCookieClearOption(config));

            return c.json({ message: "認証失敗" }, HTTP_STATUS.UNAUTHORIZED);
        }
    }
);

export { verify };
