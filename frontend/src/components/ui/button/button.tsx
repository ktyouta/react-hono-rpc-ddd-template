import { type ComponentPropsWithoutRef, type ReactNode } from "react";
import { cn } from "@/utils/cn";

/**
 * ボタンの種類（見た目ではなく役割で選ぶ）
 * - primary: 主ボタン（画面で中心となる操作）
 * - secondary: 副ボタン（戻る・キャンセルなどの補助的な操作）
 */
type Variant = "primary" | "secondary";

export type PropsType = ComponentPropsWithoutRef<"button"> & {
    variant: Variant,
    children: ReactNode,
};

const variantClasses: Record<Variant, string> = {
    primary: "bg-accent text-white enabled:hover:bg-accent-hover",
    secondary: "border-2 border-accent/30 bg-surface text-ink-sub enabled:hover:bg-canvas",
};

/**
 * ボタン（幅・高さ・余白は className で上書きできる）
 * @param props.variant ボタンの種類
 * @param props.className 上書きする Tailwind クラス
 */
export function Button({ variant, children, className, ...props }: PropsType) {

    return (
        <button
            type="button"
            {...props}
            className={cn(
                "rounded-lg px-4 py-3 font-medium transition-colors disabled:opacity-50",
                variantClasses[variant],
                className
            )}
        >
            {children}
        </button>
    );
}
