import { act, renderHook } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { useSignupForm } from "./use-signup.form";

function renderWithBirthday(year: string, month: string, day: string) {
    const { result } = renderHook(() => useSignupForm());
    act(() => {
        result.current.setValue("birthday", { year, month, day });
    });
    return result;
}

describe("useSignupForm の生年月日", () => {

    test("月の変更で選択中の日が存在しなくなった場合、日を未選択に戻すこと", () => {
        const result = renderWithBirthday("1990", "01", "31");

        act(() => {
            result.current.setValue("birthday.month", "02");
        });

        expect(result.current.getValues("birthday")).toEqual({ year: "1990", month: "02", day: "" });
    });

    test("年の変更で2月29日が存在しなくなった場合、日を未選択に戻すこと", () => {
        const result = renderWithBirthday("2000", "02", "29");

        act(() => {
            result.current.setValue("birthday.year", "2001");
        });

        expect(result.current.getValues("birthday.day")).toBe("");
    });

    test("月を変更しても選択中の日が存在する場合、日を保つこと", () => {
        const result = renderWithBirthday("1990", "01", "28");

        act(() => {
            result.current.setValue("birthday.month", "02");
        });

        expect(result.current.getValues("birthday.day")).toBe("28");
    });
});
