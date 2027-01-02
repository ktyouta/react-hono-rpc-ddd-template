import { Hono } from "hono";
import { setCookie } from "hono/cookie";
import { UpdateUserUsecase } from "../../../../application";
import { API_ENDPOINT, HTTP_STATUS } from "../../../../constant";
import { RefreshToken, UserNameUniquenessDomainService } from "../../../../domain";
import { UpdateUserRepository, UserNameUniquenessRepository } from "../../../../infrastructure";
import { authMiddleware, userOperationGuardMiddleware, validatorMiddleware } from "../../../../middleware";
import type { AppEnv } from "../../../../types";
import { toInputErrorMessage } from "../../error-message";
import { UpdateUserSchema } from "../../schema";

const updateUser = new Hono<AppEnv>().patch(
    API_ENDPOINT.USER,
    userOperationGuardMiddleware,
    authMiddleware,
    validatorMiddleware("json", UpdateUserSchema),
    async (c) => {
        const user = c.get("user");
        if (!user) {
            return c.json({ message: "認証エラー" }, HTTP_STATUS.UNAUTHORIZED);
        }
        const body = c.req.valid("json");
        const db = c.get('db');
        const config = c.get('envConfig');
        const repository = new UpdateUserRepository(db);
        const uniquenessService = new UserNameUniquenessDomainService(new UserNameUniquenessRepository(db));
        const usecase = new UpdateUserUsecase(repository, config, uniquenessService);

        const result = await usecase.execute({ userId: user.userId, name: body.name, birthday: body.birthday });

        return result.match(
            (dto) => {
                const { refreshToken, user: updatedUser } = dto.value;
                setCookie(c, RefreshToken.COOKIE_KEY, refreshToken, RefreshToken.getCookieSetOption(config));
                // トークンを含む応答をキャッシュに残さない
                c.header("Cache-Control", "no-store");
                return c.json({ message: "ユーザー情報の更新が完了しました。", data: { user: updatedUser } }, HTTP_STATUS.OK);
            },
            (error) => {
                switch (error.type) {
                    case "INVALID_INPUT":
                        return c.json({ message: "入力エラー", data: error.errors.map((e) => ({ field: e.field, message: toInputErrorMessage(e.error) })) }, HTTP_STATUS.UNPROCESSABLE_ENTITY);
                    case "DUPLICATE_NAME":
                        return c.json({ message: "既にユーザーが存在しています。" }, HTTP_STATUS.CONFLICT);
                    case "NOT_FOUND":
                        return c.json({ message: "ユーザーが見つかりません。" }, HTTP_STATUS.NOT_FOUND);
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

export { updateUser };
