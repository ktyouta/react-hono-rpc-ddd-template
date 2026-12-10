import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferResponseType, InferRequestType } from 'hono/client';

const endpoint = rpc.api.v1.user.$patch;

type SuccessResponseType = InferResponseType<typeof endpoint, 200>;
type RequestType = InferRequestType<typeof endpoint>;

// 入力エラー（422）の1件分
export type UpdateUserViolationType = InferResponseType<typeof endpoint, 422>['data'][number];

/**
 * 入力エラー（422）の明細を保持するエラー
 */
class UpdateUserError extends Error {
    readonly violations?: UpdateUserViolationType[];

    /**
     * @param message 画面上部に出すメッセージ
     * @param violations 入力エラー（422）の明細。422 以外のエラーでは渡さない
     */
    constructor(message: string, violations?: UpdateUserViolationType[]) {
        super(message);
        this.violations = violations;
    }
}

type PropsType = {
    onSuccess: (data: SuccessResponseType) => void;
    onError: (message: string, violations?: UpdateUserViolationType[]) => void;
};

export function useUpdateUserMutation(props: PropsType) {
    return useMutation({
        mutationFn: async (data: { json: RequestType['json'] }) => {
            const res = await endpoint({
                json: data.json,
            });
            // `!res.ok` での絞り込みでは 422 の `data` の型が得られないため、422 は `res.status` で個別に扱う
            if (res.status === 422) {
                const error = await res.json();
                throw new UpdateUserError(error.message, error.data);
            }
            if (!res.ok) {
                const error = await res.json();
                throw new UpdateUserError(error.message);
            }
            return res.json();
        },
        onSuccess: (data) => {
            props.onSuccess(data);
        },
        onError: (error: UpdateUserError) => {
            props.onError(error.message, error.violations);
        },
    });
}
