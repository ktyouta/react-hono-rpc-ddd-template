import { err, ok, type Result } from "neverthrow";
import type { EnvConfig } from "../../../../config";
import { AccessToken, RefreshToken } from "../../../../domain/user";
import type { IGetUserProfileRepository } from "../../../../domain/user";
import { VerifyResultDto } from "../../dto";

export type VerifyError =
  | { type: "INVALID_TOKEN" }
  | { type: "USER_NOT_FOUND" }
  | { type: "EXPIRED" };

type PropsType = {
  refreshToken: RefreshToken;
}

/**
 * 認証チェックユースケース
 */
export class VerifyUsecase {
  constructor(
    private readonly repository: IGetUserProfileRepository,
    private readonly config: EnvConfig
  ) { }

  /**
   * リフレッシュトークンを検証し、アクセストークンを発行する
   * @param refreshToken リフレッシュトークン
   * @returns 成功時はアクセストークンとプロフィールの DTO。
   * トークンが不正・有効期限切れの場合は INVALID_TOKEN（DB は問い合わせない）。
   * ユーザーが存在しない（削除済みを含む）場合は USER_NOT_FOUND。ログインからの絶対期限を過ぎている場合は EXPIRED
   */
  async execute({ refreshToken }: PropsType): Promise<Result<VerifyResultDto, VerifyError>> {
    let userId;
    try {
      userId = await refreshToken.getPayload();
    } catch {
      return err({ type: "INVALID_TOKEN" });
    }

    const userInfo = await this.repository.findUserProfile(userId);
    if (!userInfo) {
      return err({ type: "USER_NOT_FOUND" });
    }

    const isExpired = await refreshToken.isAbsoluteExpired();
    if (isExpired) {
      return err({ type: "EXPIRED" });
    }

    const accessToken = await AccessToken.create(userId, this.config);

    return ok(new VerifyResultDto(accessToken, userInfo));
  }
}
