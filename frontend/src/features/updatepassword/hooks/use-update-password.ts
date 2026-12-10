import { LoginUserContext } from '@/app/components/login-user-provider';
import { paths } from '@/config/paths';
import { useAppNavigation } from '@/hooks/use-app-navigation';
import { useState } from 'react';
import { useNavigate } from "react-router-dom";
import { toast } from 'react-toastify';
import { type UpdatePasswordViolationType, useUpdatePasswordMutation } from '../api/update-password';
import { useUpdatePasswordForm } from './use-update-password.form';

// 画面上部に出すエラー（メッセージと、API が返した入力エラーの明細）
export type UpdatePasswordErrorType = {
    message: string;
    violations: UpdatePasswordViolationType[];
};

export function useUpdatePassword() {

    // ルーティング用
    const navigate = useNavigate();
    // 画面上部に出すエラー（メッセージと入力エラーの明細は必ず一緒に変えるため、1つの状態にする）
    const [error, setError] = useState<UpdatePasswordErrorType | null>(null);
    // ログインユーザー情報
    const loginUser = LoginUserContext.useCtx();
    // フォーム
    const { register, handleSubmit, formState: { errors } } = useUpdatePasswordForm();
    // ルーティング用
    const { appGoBack } = useAppNavigation();
    // 更新リクエスト
    const postMutation = useUpdatePasswordMutation({
        onSuccess: (res) => {
            navigate(paths.home.path);
            toast.success(res.message);
        },
        onError: (message, errViolations) => {
            setError({ message, violations: errViolations ?? [] });
        },
    });

    /**
     * パスワード更新実行（前回の更新のエラーは消す）
     */
    const handleConfirm = handleSubmit((data) => {

        setError(null);

        if (!loginUser?.id) {
            setError({ message: 'ユーザー情報が取得できません', violations: [] });
            return;
        }

        postMutation.mutate({
            json: {
                nowPassword: data.nowPassword,
                newPassword: data.newPassword,
                confirmPassword: data.confirmPassword,
            },
        });
    }, () => {
        // 入力チェックで止まった場合も、前回の API のエラーは消す
        setError(null);
    });

    /**
     * 戻るボタン押下
     */
    function back() {
        appGoBack(paths.home.path);
    }

    return {
        error,
        back,
        isLoading: postMutation.isPending,
        register,
        errors,
        handleConfirm,
    }
}
