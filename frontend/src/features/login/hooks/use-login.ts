import { LoginUserContext, SetLoginUserContext } from '@/app/components/login-user-provider';
import { paths } from '@/config/paths';
import { useAppNavigation } from '@/hooks/use-app-navigation';
import { useClearSessionCache } from '@/hooks/use-clear-session-cache';
import { updateAccessToken } from '@/stores/access-token-store';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { type LoginViolationType, useLoginMutation } from '../api/login';
import { type LoginRequestType } from '../types/login-request-type';
import { useLoginForm } from './use-login-form';


// 画面上部に出すエラー（メッセージと、API が返した入力エラーの明細）
export type LoginErrorType = {
    message: string;
    violations: LoginViolationType[];
};

export function useLogin() {

    // 画面上部に出すエラー（メッセージと入力エラーの明細は必ず一緒に変えるため、1つの状態にする）
    const [error, setError] = useState<LoginErrorType | null>(null);
    // ログインユーザー情報(setter)
    const setLoginUserInfo = SetLoginUserContext.useCtx();
    // フォーム
    const { register, handleSubmit, formState: { errors }, resetField } = useLoginForm();
    // ログインユーザー情報
    const loginUser = LoginUserContext.useCtx();
    // ルーティング用
    const { appNavigate } = useAppNavigation();
    // セッションキャッシュ除去
    const { clearSessionCache } = useClearSessionCache();
    // リダイレクト先
    const [searchParams] = useSearchParams();
    const redirectTo = paths.login.getRedirectTo(searchParams);

    /**
     * ログインリクエスト
     */
    const postMutation = useLoginMutation({
        // 正常終了後の処理
        onSuccess: (res) => {
            const data = res.data;
            setLoginUserInfo(data.user);
            updateAccessToken(data.accessToken);
            // 前セッションのキャッシュ（他ユーザーのデータ・エラー）を除去
            clearSessionCache();
            appNavigate(redirectTo);
        },
        // 失敗後の処理
        onError: (errorMessage, errViolations) => {
            setError({ message: errorMessage, violations: errViolations ?? [] });
            // ユーザー名は再入力の手間を省くため残し、パスワードのみクリアする
            resetField('password');
        },
    });

    /**
     * ログインボタン押下（前回のログインのエラーは消す）
     */
    const clickLogin = handleSubmit((data) => {

        setError(null);

        const name = data.name;
        const password = data.password

        const body: LoginRequestType = {
            name,
            password,
        };

        // ログインリクエスト呼び出し
        postMutation.mutate(body);
    }, () => {
        // 入力チェックで止まった場合も、前回の API のエラーは消す
        setError(null);
    });

    /**
     * サインアップ画面に遷移
     */
    function navigateSignup() {
        appNavigate(paths.signup.path);
    }

    /**
     * エンターキー押下時イベント
     */
    function handleKeyPress(event: React.KeyboardEvent<HTMLInputElement>) {
        if (event.key === 'Enter') {
            clickLogin();
        }
    };

    return {
        error,
        isLoading: postMutation.isPending,
        register,
        errors,
        clickLogin,
        loginUser,
        redirectTo,
        navigateSignup,
        handleKeyPress,
    }
}
