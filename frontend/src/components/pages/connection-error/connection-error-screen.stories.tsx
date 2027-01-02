import type { Meta, StoryObj } from '@storybook/react';
import { ConnectionErrorScreen } from './connection-error-screen';

const meta: Meta<typeof ConnectionErrorScreen> = {
    title: 'components/pages/connection-error',
    component: ConnectionErrorScreen,
    tags: ['autodocs'],
    parameters: {
        layout: 'fullscreen',
    },
    argTypes: {
        onRetry: { action: 'retried' },
    },
};

export default meta;

type Story = StoryObj<typeof ConnectionErrorScreen>;

export const Default: Story = {};
