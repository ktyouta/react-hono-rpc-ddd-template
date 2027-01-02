import { err, ok, type Result } from "neverthrow";
import type { EnvConfig } from "../../../../config";
import { AccessToken, RefreshToken } from "../../../../domain/user";
import type { IGetUserProfileRepository } from "../../../../domain/user";
import { RefreshResultDto } from "../../dto";

export type RefreshError =
  | { type: "INVALID_TOKEN" }
  | { type: "USER_NOT_FOUND" }
  | { type: "EXPIRED" };

type PropsType = {
  refreshToken: RefreshToken;
}

/**
 * トークンリフレッシュユースケース
 */
export class RefreshUsecase {
  constructor(
    private readonly repository: IGetUserProfileRepository,
    private readonly config: EnvConfig
  ) { }

  /**
   * アクセストークンとリフレッシュトークンを再発行する
   * @param refreshToken リフレッシュトークン
   * @returns 成功時は新しいトークンとプロフィールの DTO。
   * トークンが不正・有効期限切れの場合は INVALID_TOKEN（DB は問い合わせない）。
   * ユーザーが存在しない（削除済みを含む）場合は USER_NOT_FOUND。ログインからの絶対期限を過ぎている場合は EXPIRED
   */
  async execute({ refreshToken }: PropsType): Promise<Result<RefreshResultDto, RefreshError>> {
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

    const newRefreshToken = await refreshToken.refresh();
    const accessToken = await AccessToken.create(userId, this.config);

    return ok(new RefreshResultDto(accessToken, newRefreshToken, userInfo));
  }
}
