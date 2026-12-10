import { Button, ErrorAlert, LoadingOverlay, Textbox } from '@/components';
import { type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { type LoginErrorType } from '../hooks/use-login';

type PropsType = {
    error: LoginErrorType | null,
    isLoading: boolean,
    register: UseFormRegister<{
        name: string;
        password: string;
    }>,
    errors: FieldErrors<{
        name: string;
        password: string;
    }>,
    clickLogin: (e?: React.BaseSyntheticEvent | undefined) => Promise<void>,
    navigateSignup(): void,
    handleKeyPress: (event: React.KeyboardEvent<HTMLInputElement>) => void,
}

export function Login(props: PropsType) {

    const {
        error,
        isLoading,
        register,
        errors,
        clickLogin,
        navigateSignup,
        handleKeyPress,
    } = props;

    return (
        <div className="min-h-screen bg-canvas flex items-center justify-center px-4 py-8">
            {isLoading && <LoadingOverlay />}
            <div className="w-full max-w-lg bg-surface rounded-xl shadow-lg p-8 sm:p-10">
                <h1 className="text-lg sm:text-2xl font-bold text-accent text-center mb-8 leading-snug">
                    React Hono RPC DDD Template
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
                    {/* ユーザー名 */}
                    <div>
                        <label className="block text-sm sm:text-base font-medium text-ink mb-2">
                            ユーザー名
                        </label>
                        <Textbox
                            className={`w-full h-12 px-4 rounded-lg ${errors.name ? 'border-red-500 focus:ring-red-500' : ''}`}
                            autoComplete="off"
                            registration={register("name")}
                            onKeyDown={handleKeyPress}
                        />
                        {errors.name?.message && (
                            <p className="text-red-500 text-xs sm:text-sm mt-2">{errors.name.message}</p>
                        )}
                    </div>
                    {/* パスワード */}
                    <div>
                        <label className="block text-sm sm:text-base font-medium text-ink mb-2">
                            パスワード
                        </label>
                        <Textbox
                            className={`w-full h-12 px-4 rounded-lg ${errors.password ? 'border-red-500 focus:ring-red-500' : ''}`}
                            type="password"
                            autoComplete="off"
                            registration={register("password")}
                            onKeyDown={handleKeyPress}
                        />
                        {errors.password?.message && (
                            <p className="text-red-500 text-xs sm:text-sm mt-2">{errors.password.message}</p>
                        )}
                    </div>
                    <div>
                        <span
                            className='text-accent cursor-pointer'
                            onClick={navigateSignup}
                        >
                            アカウント作成はこちらから
                        </span>
                    </div>
                    <div className="flex flex-row gap-3 mt-4">
                        <Button
                            variant="primary"
                            className="flex-1"
                            onClick={clickLogin}
                        >
                            ログイン
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
