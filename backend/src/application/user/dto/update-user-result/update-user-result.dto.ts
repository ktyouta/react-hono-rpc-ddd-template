import type { UserAggregate } from "../../../../domain/user";

export type UpdateUserResultType = {
  user: {
    id: string;
    name: string;
    birthday: string;
    darkMode: boolean;
  };
};

/**
 * ユーザー更新結果 DTO
 */
export class UpdateUserResultDto {
  private readonly _value: UpdateUserResultType;

  /**
   * @param user 更新後のユーザー
   */
  constructor(user: UserAggregate) {
    this._value = {
      user: {
        id: user.id.value,
        name: user.name.value,
        birthday: user.birthday.value,
        darkMode: user.darkMode,
      },
    };
  }

  get value(): UpdateUserResultType {
    return this._value;
  }
}
