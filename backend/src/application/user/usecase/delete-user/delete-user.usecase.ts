import { err, ok, type Result } from "neverthrow";
import type { UserId } from "../../../../domain/shared";
import type { IDeleteUserRepository } from "../../../../domain/user";

export type DeleteUserError = { type: "NOT_FOUND" };

type PropsType = {
  userId: UserId;
}

/**
 * ユーザー削除ユースケース
 */
export class DeleteUserUsecase {
  constructor(private readonly repository: IDeleteUserRepository) { }

  /**
   * ユーザーを削除する（論理削除）
   * @param userId 削除対象のユーザーID
   * @returns 成功時は ok。対象ユーザーが存在しない（削除済みを含む）場合は NOT_FOUND（削除しない）
   */
  async execute({ userId }: PropsType): Promise<Result<void, DeleteUserError>> {
    const user = await this.repository.findUser(userId);
    if (!user) {
      return err({ type: "NOT_FOUND" });
    }

    user.delete();

    if (!(await this.repository.deleteUser(user))) {
      return err({ type: "NOT_FOUND" });
    }
    return ok(undefined);
  }
}
