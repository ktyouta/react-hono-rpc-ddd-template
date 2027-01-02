import type { Meta, StoryObj } from '@storybook/react';
import { MdHome, MdRefresh } from 'react-icons/md';
import { IconTextButton } from './icon-text-button';

const meta: Meta<typeof IconTextButton> = {
    title: 'components/ui/icon-text-button',
    component: IconTextButton,
    tags: ['autodocs'],
    argTypes: {
        icon: { control: false },
        onClick: { action: 'clicked' },
    },
};

export default meta;

type Story = StoryObj<typeof IconTextButton>;

export const Home: Story = {
    args: {
        icon: MdHome,
        children: 'ホームに戻る',
    },
};

export const Retry: Story = {
    args: {
        icon: MdRefresh,
        children: '再試行',
    },
};
