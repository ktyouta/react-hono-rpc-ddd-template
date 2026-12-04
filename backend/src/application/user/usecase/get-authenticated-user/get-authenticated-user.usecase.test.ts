import { describe, it, expect, vi } from "vitest";
import { GetAuthenticatedUserUsecase } from "..";
import { UserId } from "../../../../domain/shared";
import type { IGetUserProfileRepository, UserProfile } from "../../../../domain/user";

const PROFILE: UserProfile = {
  id: "01ARZ3NDEKTSV4RRFFQ69G5FAV",
  name: "testuser",
  birthday: "19900101",
  darkMode: true,
};

function createRepository(profile: UserProfile | undefined) {
  return {
    findUserProfile: vi.fn<IGetUserProfileRepository["findUserProfile"]>().mockResolvedValue(profile),
  } satisfies IGetUserProfileRepository;
}

describe("GetAuthenticatedUserUsecase", () => {
  it("ユーザーが存在する場合、プロフィールを含む結果を返すこと", async () => {
    const usecase = new GetAuthenticatedUserUsecase(createRepository(PROFILE));

    const result = await usecase.execute({ userId: UserId.of(PROFILE.id) });

    expect(result._unsafeUnwrap().value).toEqual(PROFILE);
  });

  it("ユーザーが存在しない場合、NOT_FOUNDを返すこと", async () => {
    const usecase = new GetAuthenticatedUserUsecase(createRepository(undefined));

    const result = await usecase.execute({ userId: UserId.of(PROFILE.id) });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "NOT_FOUND" });
  });
});
