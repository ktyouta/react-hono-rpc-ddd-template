import type { Meta, StoryObj } from "@storybook/react";
import { Button, type PropsType } from "./button";

const meta: Meta<PropsType> = {
    title: "components/ui/button",
    component: Button,
    tags: ["autodocs"],
    argTypes: {
        variant: {
            control: "select",
            options: ["primary", "secondary"],
        },
        onClick: { action: "clicked" },
    },
};

export default meta;
type Story = StoryObj<PropsType>;

export const Primary: Story = {
    args: {
        variant: "primary",
        children: "主ボタン",
    },
};

export const Secondary: Story = {
    args: {
        variant: "secondary",
        children: "副ボタン",
    },
};

export const Disabled: Story = {
    args: {
        variant: "primary",
        children: "無効なボタン",
        disabled: true,
    },
};

export const Custom: Story = {
    args: {
        variant: "primary",
        children: "ボタン(カスタム)",
        className: "py-[15px] px-[30px]"
    },
};
