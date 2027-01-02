import { Hono } from "hono";
import { getCookie, setCookie } from "hono/cookie";
import { RefreshUsecase } from "../../../../application";
import { API_ENDPOINT, HTTP_STATUS } from "../../../../constant";
import { Cookie, RefreshToken } from "../../../../domain";
import { GetUserProfileRepository } from "../../../../infrastructure";
import type { AppEnv } from "../../../../types";

/**
 * トークンリフレッシュ
 * @route POST /api/v1/refresh
 */
const refresh = new Hono<AppEnv>().post(API_ENDPOINT.REFRESH, async (c) => {

    const config = c.get('envConfig');

    // Cookie にトークンがない場合だけを認証失敗とする（DB の障害等は errorHandler に任せ、Cookie を消さない）
    let refreshToken: RefreshToken;
    try {
        refreshToken = RefreshToken.get(new Cookie(getCookie(c)), config);
    } catch (e) {
        console.warn(`Refresh failed: ${e}`);
        return c.json({ message: "認証失敗" }, HTTP_STATUS.UNAUTHORIZED);
    }

    const db = c.get('db');
    const repository = new GetUserProfileRepository(db);
    const usecase = new RefreshUsecase(repository, config);

    const result = await usecase.execute({ refreshToken });

    return result.match(
        (dto) => {
            const { accessToken, refreshToken: newRefreshToken, user } = dto.value;
            setCookie(c, RefreshToken.COOKIE_KEY, newRefreshToken, RefreshToken.getCookieSetOption(config));
            // トークンを含む応答をキャッシュに残さない
            c.header("Cache-Control", "no-store");
            return c.json({ message: "認証成功", data: { accessToken, user } }, HTTP_STATUS.OK);
        },
        (error) => {
            console.warn(`Refresh failed: ${error.type}`);
            switch (error.type) {
                case "INVALID_TOKEN":
                case "USER_NOT_FOUND":
                case "EXPIRED":
                    setCookie(c, RefreshToken.COOKIE_KEY, "", RefreshToken.getCookieClearOption(config));
                    return c.json({ message: "認証失敗" }, HTTP_STATUS.UNAUTHORIZED);
                default: {
                    // 全てのエラー種別を網羅していることを型で保証する
                    error satisfies never;
                    return c.json({ message: "サーバーエラー" }, HTTP_STATUS.INTERNAL_SERVER_ERROR);
                }
            }
        },
    );
});

export { refresh };
