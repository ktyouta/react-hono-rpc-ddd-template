import { Button, ErrorAlert, LoadingOverlay, Textbox } from "@/components";
import { type BaseSyntheticEvent } from "react";
import { type FieldErrors, type UseFormRegister } from "react-hook-form";
import { type UpdatePasswordErrorType } from "../hooks/use-update-password";

type PropsType = {
    error: UpdatePasswordErrorType | null,
    back: () => void,
    isLoading: boolean,
    register: UseFormRegister<{
        nowPassword: string;
        newPassword: string;
        confirmPassword: string;
    }>,
    errors: FieldErrors<{
        nowPassword: string;
        newPassword: string;
        confirmPassword: string;
    }>,
    handleConfirm: (e?: BaseSyntheticEvent | undefined) => Promise<void>
}

export function UpdatePassword(props: PropsType) {

    const {
        error,
        back,
        isLoading,
        register,
        errors,
        handleConfirm
    } = { ...props };

    return (
        <div className="min-h-screen bg-canvas flex items-center justify-center px-4 py-8">
            {isLoading && <LoadingOverlay />}
            <div className="w-full max-w-lg bg-surface rounded-xl shadow-lg p-8 sm:p-10">
                <h1 className="text-2xl font-bold text-accent text-center mb-8">
                    パスワード変更
                </h1>
                {error && (
                    <ErrorAlert className="mb-6 text-sm sm:text-base">
                        <p>{error.message}</p>
                        {error.violations.length > 0 && (
                            <ul className="mt-2 list-disc pl-5">
                                {error.violations.map((violation) => (
                                    <li key={`${violation.field}-${violation.message}`}>
                                        {violation.message}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </ErrorAlert>
                )}
                <div className="flex flex-col gap-6">
                    <div>
                        <label className="block text-sm sm:text-base font-medium text-ink mb-2">
                            現在のパスワード
                        </label>
                        <Textbox
                            className={`w-full h-12 px-4 rounded-lg ${errors.nowPassword ? 'border-red-500 focus:ring-red-500' : ''}`}
                            type="password"
                            autoComplete="off"
                            registration={register("nowPassword")}
                        />
                        {errors.nowPassword?.message && (
                            <p className="text-red-500 text-xs sm:text-sm mt-2">{errors.nowPassword.message}</p>
                        )}
                    </div>
                    <div>
                        <label className="block text-sm sm:text-base font-medium text-ink mb-2">
                            新しいパスワード
                        </label>
                        <Textbox
                            className={`w-full h-12 px-4 rounded-lg ${errors.newPassword ? 'border-red-500 focus:ring-red-500' : ''}`}
                            type="password"
                            autoComplete="off"
                            registration={register("newPassword")}
                        />
                        {errors.newPassword?.message && (
                            <p className="text-red-500 text-xs sm:text-sm mt-2">{errors.newPassword.message}</p>
                        )}
                    </div>
                    <div>
                        <label className="block text-sm sm:text-base font-medium text-ink mb-2">
                            確認用パスワード
                        </label>
                        <Textbox
                            className={`w-full h-12 px-4 rounded-lg ${errors.confirmPassword ? 'border-red-500 focus:ring-red-500' : ''}`}
                            type="password"
                            autoComplete="off"
                            registration={register("confirmPassword")}
                        />
                        {errors.confirmPassword?.message && (
                            <p className="text-red-500 text-xs sm:text-sm mt-2">{errors.confirmPassword.message}</p>
                        )}
                    </div>
                    <div className="flex flex-row gap-3 mt-4">
                        <Button
                            variant="secondary"
                            className="flex-1"
                            onClick={back}
                        >
                            戻る
                        </Button>
                        <Button
                            variant="primary"
                            className="flex-1"
                            onClick={handleConfirm}
                        >
                            変更
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
