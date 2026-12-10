import type { Meta, StoryObj } from '@storybook/react';
import { useForm } from 'react-hook-form';
import { type SignupErrorType } from '../hooks/use-signup';
import { Signup } from './signup';

const meta: Meta<typeof Signup> = {
    title: 'features/signup',
    component: Signup,
    parameters: {
        layout: 'fullscreen',
    },
};

export default meta;
type Story = StoryObj<typeof Signup>;

type StoryArgsType = {
    error?: SignupErrorType;
};

/**
 * 表示を確かめるための画面（エラーの表示だけを切り替える）
 * @param props 表示するエラー（省略時はエラーなし）
 */
function SignupStory(props: StoryArgsType) {
    const { register, watch, formState: { errors } } = useForm<{
        name: string;
        birthday: {
            year: string;
            month: string;
            day: string;
        };
        password: string;
        confirmPassword: string;
    }>({
        defaultValues: {
            name: '',
            birthday: { year: '2000', month: '01', day: '01' },
            password: '',
            confirmPassword: '',
        },
    });
    return (
        <Signup
            error={props.error ?? null}
            yearCoomboList={[
                { label: '選択してください', value: '' },
                { label: '2000', value: '2000' },
                { label: '1999', value: '1999' },
                { label: '1998', value: '1998' },
            ]}
            back={() => {
                alert("戻るボタンが押されました");
            }}
            isLoading={false}
            register={register}
            errors={errors}
            watch={watch}
            handleConfirm={async () => {
                alert("登録ボタンが押されました");
            }}
        />
    );
}

export const Default: Story = {
    render: () => <SignupStory />,
};

// API が入力エラーを返した
export const WithViolations: Story = {
    render: () => (
        <SignupStory
            error={{
                message: '入力エラー',
                violations: [
                    { field: 'name', message: 'ユーザー名は3文字以上で入力してください' },
                    { field: 'birthday', message: '生年月日は実在する日付を入力してください' },
                    { field: 'confirmPassword', message: '確認用パスワードが一致しません。' },
                ],
            }}
        />
    ),
};
