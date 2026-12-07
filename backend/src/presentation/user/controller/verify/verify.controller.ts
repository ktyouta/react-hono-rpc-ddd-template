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

        // Cookie にトークンがない場合だけを認証失敗とする（DB の障害等は errorHandler に任せ、Cookie を消さない）
        let refreshToken: RefreshToken;
        try {
            refreshToken = RefreshToken.get(new Cookie(getCookie(c)), config);
        } catch (e) {
            console.warn(`Verify failed: ${e}`);
            return c.json({ message: "認証失敗" }, HTTP_STATUS.UNAUTHORIZED);
        }

        const db = c.get('db');
        const repository = new GetUserProfileRepository(db);
        const usecase = new VerifyUsecase(repository, config);

        const result = await usecase.execute({ refreshToken });

        return result.match(
            (dto) => c.json({
                message: "認証成功",
                data: {
                    accessToken: dto.value.accessToken,
                    userInfo: {
                        id: dto.value.user.id,
                        name: dto.value.user.name,
                        birthday: dto.value.user.birthday,
                        darkMode: dto.value.user.darkMode,
                    },
                },
            }, HTTP_STATUS.OK),
            (error) => {
                console.warn(`Verify failed: ${error.type}`);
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
    }
);

export { verify };
