import { getDayList } from "@/utils/date-select-options";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { SignupRequestSchema, type SignupRequestType } from "../types/signup-request-type";


export function useSignupForm() {

    const form = useForm<SignupRequestType>({
        resolver: zodResolver(SignupRequestSchema),
        defaultValues: {
            name: ``,
            birthday: {
                year: ``,
                month: ``,
                day: ``,
            },
            password: ``,
            confirmPassword: ``,
        },
        mode: "onSubmit",
        reValidateMode: "onSubmit",
    });
    const { control, setValue } = form;

    // 選択中の年・月・日
    const [year, month, day] = useWatch({ control, name: [`birthday.year`, `birthday.month`, `birthday.day`] });

    // 年・月の変更で選択中の日が選択肢からなくなった場合、未選択に戻す（画面の表示と送信する値のずれを防ぐ）
    useEffect(() => {
        if (day && !getDayList(year, month).some((option) => option.value === day)) {
            setValue(`birthday.day`, ``);
        }
    }, [year, month, day, setValue]);

    return form;
}