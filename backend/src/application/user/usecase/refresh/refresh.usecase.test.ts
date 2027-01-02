import { afterEach, describe, it, expect, vi } from "vitest";
import { RefreshUsecase } from "..";
import { Cookie, RefreshToken } from "../../../../domain/user";
import { UserId } from "../../../../domain/shared";
import type { IGetUserProfileRepository, UserProfile } from "../../../../domain/user";
import type { EnvConfig } from "../../../../config";

const testConfig: EnvConfig = {
  accessTokenJwtKey: "test-jwt-secret-key-for-access-token",
  accessTokenExpires: "15m",
  refreshTokenJwtKey: "test-jwt-secret-key-for-refresh-token",
  refreshTokenExpires: "7d",
  pepper: "test-pepper",
  corsOrigin: ["http://localhost:5173"],
  isProduction: false,
  allowUserOperation: true,
};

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

describe("RefreshUsecase", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("トークンが正しくユーザーが存在する場合、okと新しいアクセストークン・プロフィールを返すこと", async () => {
    const usecase = new RefreshUsecase(createRepository(PROFILE), testConfig);
    const refreshToken = await RefreshToken.create(UserId.of(PROFILE.id), testConfig);

    const result = await usecase.execute({ refreshToken });

    const dto = result._unsafeUnwrap();
    expect(dto.value.accessToken).toBeTruthy();
    expect(dto.value.user).toEqual(PROFILE);
  });

  it("トークンが不正な場合、INVALID_TOKENを返し、ユーザーを取得しないこと", async () => {
    const repository = createRepository(PROFILE);
    const usecase = new RefreshUsecase(repository, testConfig);
    const refreshToken = RefreshToken.get(new Cookie({ [RefreshToken.COOKIE_KEY]: "invalid-token" }), testConfig);

    const result = await usecase.execute({ refreshToken });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "INVALID_TOKEN" });
    expect(repository.findUserProfile).not.toHaveBeenCalled();
  });

  it("ユーザーが存在しない場合、USER_NOT_FOUNDを返すこと", async () => {
    const usecase = new RefreshUsecase(createRepository(undefined), testConfig);
    const refreshToken = await RefreshToken.create(UserId.of(PROFILE.id), testConfig);

    const result = await usecase.execute({ refreshToken });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "USER_NOT_FOUND" });
  });

  it("ログインから7日を過ぎている場合、INVALID_TOKENを返し、ユーザーを取得しないこと", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const repository = createRepository(PROFILE);
    const usecase = new RefreshUsecase(repository, testConfig);

    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    const refreshToken = await RefreshToken.create(UserId.of(PROFILE.id), testConfig);
    // ログインから8日後
    vi.setSystemTime(new Date("2026-01-09T00:00:00Z"));

    const result = await usecase.execute({ refreshToken });

    expect(result._unsafeUnwrapErr()).toEqual({ type: "INVALID_TOKEN" });
    expect(repository.findUserProfile).not.toHaveBeenCalled();
  });
});
