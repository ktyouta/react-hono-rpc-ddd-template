/**
 * アプリ内のパスかどうかを判定する
 * 「//example.com」やタブ文字を含む値は、ブラウザが外部サイトの URL として解釈するため、URL として解釈した結果で判定する
 * @param path 判定対象のパス
 * @returns アプリ内のパスの場合は true
 */
function isInternalPath(path: string): boolean {
    if (!path.startsWith('/')) {
        return false;
    }
    try {
        const url = new URL(path, window.location.origin);
        return url.origin === window.location.origin && !url.pathname.startsWith('//');
    } catch {
        return false;
    }
}

export const paths = {
    home: {
        path: '/',
        getHref: () => paths.home.path,
    },
    sample: {
        path: '/sample',
        getHref: () => paths.sample.path,
    },
    mypage: {
        path: '/mypage',
        getHref: () => paths.mypage.path,
    },
    login: {
        path: '/login',
        getHref: (redirectTo?: string) => `${paths.login.path}${redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ``}`,
        // ログイン後の移動先（外部サイトへ移動させないため、アプリ内のパス以外はホームにする）
        getRedirectTo: (searchParams: URLSearchParams): string => {
            const redirectTo = searchParams.get('redirectTo');
            return redirectTo && isInternalPath(redirectTo) ? redirectTo : paths.home.path;
        },
    },
    signup: {
        path: '/signup',
        getHref: (redirectTo?: string) => `${paths.signup.path}${redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ``}`,
    },
    updateUser: {
        path: '/update-user',
        getHref: (redirectTo?: string) => `${paths.updateUser.path}${redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ``}`,
    },
    updatePassword: {
        path: '/update-password',
        getHref: (redirectTo?: string) => `${paths.updatePassword.path}${redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ``}`,
    }
} as const;