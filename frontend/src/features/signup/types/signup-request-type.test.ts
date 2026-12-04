import { describe, expect, test } from "vitest";
import { SignupRequestSchema } from "./signup-request-type";

function parsePassword(password: string) {
    return SignupRequestSchema.safeParse({
        name: "testuser",
        birthday: { year: "1990", month: "01", day: "01" },
        password,
        confirmPassword: password,
    });
}

// バックエンドの NewPassword と同じ条件であること
describe("SignupRequestSchema のパスワード", () => {

    test("7文字の場合、エラーになること", () => {
        const result = parsePassword("abcde1!");

        expect(result.error?.issues.map((e) => e.message)).toEqual(["パスワードは8文字以上で入力してください"]);
    });

    test("半角英数記号以外を含む場合、エラーになること", () => {
        const result = parsePassword("パスワード12345");

        expect(result.error?.issues.map((e) => e.message)).toEqual(["パスワードは半角英数記号で入力してください"]);
    });

    test("8文字の半角英数記号の場合、通過すること", () => {
        expect(parsePassword("abcdef1!").success).toBe(true);
    });

    test("31文字以上でも通過すること", () => {
        expect(parsePassword("a".repeat(31)).success).toBe(true);
    });
});
