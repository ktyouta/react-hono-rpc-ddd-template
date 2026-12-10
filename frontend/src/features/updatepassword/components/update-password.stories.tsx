import type { Meta, StoryObj } from '@storybook/react';
import { useForm } from 'react-hook-form';
import { type UpdatePasswordErrorType } from '../hooks/use-update-password';
import { UpdatePassword } from './update-password';

const meta: Meta<typeof UpdatePassword> = {
    title: 'features/updatepassword',
    component: UpdatePassword,
    parameters: {
        layout: 'fullscreen',
    },
};

export default meta;
type Story = StoryObj<typeof UpdatePassword>;

type StoryArgsType = {
    error?: UpdatePasswordErrorType;
};

/**
 * 表示を確かめるための画面（エラーの表示だけを切り替える）
 * @param props 表示するエラー（省略時はエラーなし）
 */
function UpdatePasswordStory(props: StoryArgsType) {
    const { register, formState: { errors } } = useForm<{
        nowPassword: string;
        newPassword: string;
        confirmPassword: string;
    }>({
        defaultValues: { nowPassword: '', newPassword: '', confirmPassword: '' },
    });
    return (
        <UpdatePassword
            error={props.error ?? null}
            back={() => {
                alert("戻るボタンが押されました");
            }}
            isLoading={false}
            register={register}
            errors={errors}
            handleConfirm={async () => {
                alert("登録ボタンが押されました");
            }}
        />
    );
}

export const Default: Story = {
    render: () => <UpdatePasswordStory />,
};

// API が入力エラーを返した
export const WithViolations: Story = {
    render: () => (
        <UpdatePasswordStory
            error={{
                message: '入力エラー',
                violations: [
                    { field: 'newPassword', message: 'パスワードは半角英数記号で入力してください' },
                    { field: 'confirmPassword', message: '確認用パスワードが一致しません。' },
                ],
            }}
        />
    ),
};
