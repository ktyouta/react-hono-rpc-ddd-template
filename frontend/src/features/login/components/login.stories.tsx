import type { Meta, StoryObj } from '@storybook/react';
import { useForm } from 'react-hook-form';
import { type LoginErrorType } from '../hooks/use-login';
import { Login } from './login';

const meta: Meta<typeof Login> = {
    title: 'features/login/login',
    component: Login,
    parameters: {
        layout: 'fullscreen',
    },
};

export default meta;
type Story = StoryObj<typeof Login>;

type StoryArgsType = {
    error?: LoginErrorType;
};

/**
 * 表示を確かめるための画面（エラーの表示だけを切り替える）
 * @param props 表示するエラー（省略時はエラーなし）
 */
function LoginStory(props: StoryArgsType) {
    const { register, formState: { errors } } = useForm<{
        name: string;
        password: string;
    }>({
        defaultValues: { name: '', password: '' },
    });
    return (
        <Login
            error={props.error ?? null}
            isLoading={false}
            register={register}
            errors={errors}
            clickLogin={async () => {
                alert("ログインボタンが押されました");
            }}
            navigateSignup={() => {
                alert("アカウント作成リンクが押されました");
            }}
            handleKeyPress={() => {}}
        />
    );
}

export const Default: Story = {
    render: () => <LoginStory />,
};

// API が入力エラーを返した
export const WithViolations: Story = {
    render: () => (
        <LoginStory
            error={{
                message: '入力エラー',
                violations: [
                    { field: 'name', message: 'ユーザー名を入力してください' },
                    { field: 'password', message: 'パスワードを入力してください' },
                ],
            }}
        />
    ),
};
