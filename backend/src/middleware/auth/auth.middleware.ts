import type { MiddlewareHandler } from "hono";
import { GetAuthenticatedUserUsecase } from "../../application";
import { HTTP_STATUS } from "../../constant";
import { AccessToken, Header, type UserId } from "../../domain";
import { GetUserProfileRepository } from "../../infrastructure";
import type { AppEnv } from "../../types";


/**
 * 認証ミドルウェア
 */
export const authMiddleware: MiddlewareHandler<AppEnv> = async (c, next) => {

    // トークンの不備だけを認証エラーとする（DB の障害等は errorHandler に任せる）
    let userId: UserId;
    try {
        const header = new Header(c.req.raw);
        const accessToken = AccessToken.get(header, c.get('envConfig'));
        userId = await accessToken.getPayload();
    } catch (err) {
        console.error("Auth error:", err);
        return c.json({ message: "認証エラー" }, HTTP_STATUS.UNAUTHORIZED);
    }

    const db = c.get('db');
    const repository = new GetUserProfileRepository(db);
    const usecase = new GetAuthenticatedUserUsecase(repository);

    const result = await usecase.execute({ userId });

    return result.match(
        async (dto) => {
            const userInfo = dto.value;
            c.set("user", {
                userId,
                info: {
                    id: userInfo.id,
                    name: userInfo.name,
                    birthday: userInfo.birthday,
                },
            });
            await next();
        },
        // エラー種別が NOT_FOUND のみのため switch で振り分けない（単一の型は never に絞り込まれず、網羅性の検査が型エラーになる）
        () => c.json({ message: "認証エラー" }, HTTP_STATUS.UNAUTHORIZED),
    );
};
