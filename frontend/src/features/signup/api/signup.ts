import { rpc } from '@/lib/rpc-client';
import { useMutation } from '@tanstack/react-query';
import type { InferResponseType, InferRequestType } from 'hono/client';

const endpoint = rpc.api.v1.user.$post;

type SuccessResponseType = InferResponseType<typeof endpoint, 201>;
type RequestType = InferRequestType<typeof endpoint>['json'];

// 入力エラー（422）の1件分
export type SignupViolationType = InferResponseType<typeof endpoint, 422>['data'][number];

/**
 * 入力エラー（422）の明細を保持するエラー
 */
class SignupError extends Error {
    readonly violations?: SignupViolationType[];

    /**
     * @param message 画面上部に出すメッセージ
     * @param violations 入力エラー（422）の明細。422 以外のエラーでは渡さない
     */
    constructor(message: string, violations?: SignupViolationType[]) {
        super(message);
        this.violations = violations;
    }
}

type PropsType = {
    onSuccess: (data: SuccessResponseType) => void;
    onError: (message: string, violations?: SignupViolationType[]) => void;
};

export function useSignupMutation(props: PropsType) {
    return useMutation({
        mutationFn: async (data: RequestType) => {
            const res = await endpoint({ json: data });
            // `!res.ok` での絞り込みでは 422 の `data` の型が得られないため、422 は `res.status` で個別に扱う
            if (res.status === 422) {
                const error = await res.json();
                throw new SignupError(error.message, error.data);
            }
            if (!res.ok) {
                const error = await res.json();
                throw new SignupError(error.message);
            }
            return res.json();
        },
        onSuccess: (data) => {
            props.onSuccess(data);
        },
        onError: (error: SignupError) => {
            props.onError(error.message, error.violations);
        },
    });
}
