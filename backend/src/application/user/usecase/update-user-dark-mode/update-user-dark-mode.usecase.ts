import { err, ok, type Result } from "neverthrow";
import type { UserId } from "../../../../domain/shared";
import type { IUpdateUserDarkModeRepository } from "../../../../domain/user";
import { UpdateUserDarkModeResultDto } from "../../dto";

export type UpdateUserDarkModeError = { type: "NOT_FOUND" };

type PropsType = {
  userId: UserId;
  darkMode: boolean;
}

/**
 * ユーザーダークモード設定更新ユースケース
 */
export class UpdateUserDarkModeUsecase {
  constructor(private readonly repository: IUpdateUserDarkModeRepository) { }

  /**
   * ダークモード設定を更新する
   * @param userId 更新対象のユーザーID
   * @param darkMode 更新後のダークモード設定
   * @returns 成功時は更新後の設定の DTO。対象ユーザーが存在しない（削除済みを含む）場合は NOT_FOUND（更新しない）
   */
  async execute({ userId, darkMode }: PropsType): Promise<Result<UpdateUserDarkModeResultDto, UpdateUserDarkModeError>> {
    const user = await this.repository.findUser(userId);
    if (!user) {
      return err({ type: "NOT_FOUND" });
    }

    user.updateDarkMode(darkMode);

    if (!(await this.repository.updateDarkMode(user))) {
      return err({ type: "NOT_FOUND" });
    }

    return ok(new UpdateUserDarkModeResultDto(user.darkMode));
  }
}
