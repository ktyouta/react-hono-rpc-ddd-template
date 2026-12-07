import { Hono } from "hono";
import { GetSampleUsecase } from "../../../../application";
import { API_ENDPOINT, HTTP_STATUS } from "../../../../constant";
import { GetSampleRepository } from "../../../../infrastructure";
import { validatorMiddleware } from "../../../../middleware";
import type { AppEnv } from "../../../../types";
import { GetSampleParamSchema } from "../../schema";

/**
 * サンプル取得
 * @route GET /api/v1/sample/:id
 */
const getSampleById = new Hono<AppEnv>().get(
  `${API_ENDPOINT.SAMPLE}/:id`,
  validatorMiddleware("param", GetSampleParamSchema),
  async (c) => {
    const { id } = c.req.valid("param");
    const db = c.get('db');
    const repository = new GetSampleRepository(db);
    const usecase = new GetSampleUsecase(repository);

    const result = await usecase.execute({ id });
    return result.match(
      (dto) => c.json({ message: "サンプルを取得しました。", data: dto.value }, HTTP_STATUS.OK),
      // エラー種別が NOT_FOUND のみのため switch で振り分けない（単一の型は never に絞り込まれず、網羅性の検査が型エラーになる）
      () => c.json({ message: "サンプルが見つかりません。" }, HTTP_STATUS.NOT_FOUND),
    );
  }
);

export { getSampleById };
