import type { ReactNode } from 'react';
import type { IconType } from 'react-icons';

type PropsType = {
    icon: IconType;
    children: ReactNode;
    onClick: () => void;
}

/**
 * アイコン付きの下線文字のボタン（エラー画面など、操作が1つだけの画面で使う）
 */
export function IconTextButton({ icon: Icon, children, onClick }: PropsType) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="flex items-center gap-1 px-4 py-2 text-xl text-accent hover:opacity-80"
        >
            <Icon className="text-2xl" />
            <span className="underline">
                {children}
            </span>
        </button>
    );
}
