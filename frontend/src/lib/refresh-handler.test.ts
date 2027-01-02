import { ConnectionError, RefreshUnauthorizedError } from '@/lib/errors';
import { registerResetLogin, resetAccessToken, updateAccessToken } from '@/stores/access-token-store';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { getAccessToken, handleRefresh, type RefreshResultType } from './refresh-handler';

vi.mock('@/config/env', () => ({
    env: { API_URL: 'http://localhost:8787' },
}));

const REFRESH_RESULT: RefreshResultType = {
    accessToken: 'new-token',
    user: { id: '1', name: 'test', birthday: '19900101', darkMode: false },
};

function createResponse(status: number, body: object): Response {
    return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

describe('handleRefresh', () => {

    const fetchMock = vi.fn<typeof fetch>();
    const resetUser = vi.fn();
    const moveLogin = vi.fn();

    beforeEach(() => {
        fetchMock.mockReset();
        resetUser.mockReset();
        moveLogin.mockReset();
        vi.stubGlobal('fetch', fetchMock);
        registerResetLogin({ resetUser, moveLogin });
        updateAccessToken('old-token');
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        resetAccessToken();
    });

    test('成功した場合、アクセストークンを保存し、トークンとユーザー情報を返す', async () => {

        fetchMock.mockResolvedValue(createResponse(200, { message: '認証成功', data: REFRESH_RESULT }));

        await expect(handleRefresh()).resolves.toEqual(REFRESH_RESULT);

        expect(getAccessToken()).toBe('new-token');
        expect(resetUser).not.toHaveBeenCalled();
    });

    test('401の場合、ログイン情報を消してログイン画面に遷移し、RefreshUnauthorizedErrorを投げる', async () => {

        fetchMock.mockResolvedValue(createResponse(401, { message: '認証失敗' }));

        await expect(handleRefresh()).rejects.toBeInstanceOf(RefreshUnauthorizedError);

        expect(getAccessToken()).toBeNull();
        expect(resetUser).toHaveBeenCalledTimes(1);
        expect(moveLogin).toHaveBeenCalledTimes(1);
    });

    test('通信エラーの場合、ログイン情報を残し、ConnectionErrorを投げる', async () => {

        fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

        await expect(handleRefresh()).rejects.toBeInstanceOf(ConnectionError);

        expect(getAccessToken()).toBe('old-token');
        expect(resetUser).not.toHaveBeenCalled();
        expect(moveLogin).not.toHaveBeenCalled();
    });

    test('500の場合、ログイン情報を残す', async () => {

        fetchMock.mockResolvedValue(createResponse(500, { message: 'サーバーエラー' }));

        await expect(handleRefresh()).rejects.toThrow('トークンの更新に失敗しました。');

        expect(getAccessToken()).toBe('old-token');
        expect(resetUser).not.toHaveBeenCalled();
        expect(moveLogin).not.toHaveBeenCalled();
    });

    test('同時に呼ばれた場合、通信は1回で、全ての呼び出しに同じ結果を返す', async () => {

        fetchMock.mockResolvedValue(createResponse(200, { message: '認証成功', data: REFRESH_RESULT }));

        const results = await Promise.all([handleRefresh(), handleRefresh(), handleRefresh()]);

        expect(results).toEqual([REFRESH_RESULT, REFRESH_RESULT, REFRESH_RESULT]);
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    test('同時に呼ばれて失敗した場合、全ての呼び出しに失敗を伝え、次の呼び出しでは再び通信する', async () => {

        fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

        const results = await Promise.allSettled([handleRefresh(), handleRefresh()]);

        expect(results.map((result) => result.status)).toEqual(['rejected', 'rejected']);
        expect(fetchMock).toHaveBeenCalledTimes(1);

        fetchMock.mockResolvedValueOnce(createResponse(200, { message: '認証成功', data: REFRESH_RESULT }));

        await expect(handleRefresh()).resolves.toEqual(REFRESH_RESULT);
        expect(fetchMock).toHaveBeenCalledTimes(2);
    });
});
