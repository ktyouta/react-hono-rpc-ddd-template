export class NotFoundError extends Error {

    constructor() {
        super(`Not Found`);
    }
}

/**
 * リフレッシュトークンが無効（期限切れなど）で、トークンを更新できないことを表すエラー
 */
export class RefreshUnauthorizedError extends Error {

    constructor() {
        super(`Refresh Unauthorized`);
    }
}
