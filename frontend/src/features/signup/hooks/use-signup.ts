import { SetLoginUserContext } from '@/app/components/login-user-provider';
import { paths } from '@/config/paths';
import { useClearSessionCache } from '@/hooks/use-clear-session-cache';
import { useCreateYearList } from '@/hooks/use-create-year-list';
import { updateAccessToken } from '@/stores/access-token-store';
import { useState } from 'react';
import { useNavigate } from "react-router-dom";
import { type SignupViolationType, useSignupMutation } from '../api/signup';
import { useSignupForm } from './use-signup.form';

/**
 * 生年月日をyyyyMMdd形式に変換
 */
function formatBirthday(birthday: { year: string; month: string; day: string }): string {
    const month = birthday.month.padStart(2, '0');
    const day = birthday.day.padStart(2, '0');
    return `${birthday.year}${month}${day}`;
}

// 画面上部に出すエラー（メッセージと、API が返した入力エラーの明細）
export type SignupErrorType = {
    message: string;
    violations: SignupViolationType[];
};

export function useSignup() {

    // ルーティング用
    const navigate = useNavigate();
    // 画面上部に出すエラー（メッセージと入力エラーの明細は必ず一緒に変えるため、1つの状態にする）
    const [error, setError] = useState<SignupErrorType | null>(null);
    // ログインユーザー情報(setter)
    const setLoginUserInfo = SetLoginUserContext.useCtx();
    // 年リスト
    const yearCoomboList = useCreateYearList();
    // セッションキャッシュ除去
    const { clearSessionCache } = useClearSessionCache();
    // フォーム
    const { register, handleSubmit, formState: { errors }, resetField, watch } = useSignupForm();
    // 登録リクエスト
    const postMutation = useSignupMutation({
        // 正常終了後の処理
        onSuccess: (res) => {
            const data = res.data;
            setLoginUserInfo(data.user);
            updateAccessToken(data.accessToken);
            // 前セッションのキャッシュ（他ユーザーのデータ・エラー）を除去
            clearSessionCache();
            navigate(paths.home.path);
        },
        // 失敗後の処理
        onError: (message, errViolations) => {

            //エラーメッセージを表示
            setError({ message, violations: errViolations ?? [] });

            // ユーザー名・生年月日は再入力の手間を省くため残し、パスワードのみクリアする
            resetField('password');
            resetField('confirmPassword');
        },
    });

    /**
     * ユーザー登録実行（前回の登録のエラーは消す）
     */
    const handleConfirm = handleSubmit((data) => {

        setError(null);

        // 登録リクエスト呼び出し
        postMutation.mutate({
            name: data.name,
            birthday: formatBirthday(data.birthday),
            password: data.password,
            confirmPassword: data.confirmPassword,
        });
    }, () => {
        // 入力チェックで止まった場合も、前回の API のエラーは消す
        setError(null);
    });

    /**
     * 戻るボタン押下
     */
    function back() {
        navigate(paths.login.path);
    }

    return {
        error,
        yearCoomboList,
        back,
        isLoading: postMutation.isPending,
        register,
        errors,
        handleConfirm,
        watch,
    }
}