import { type ReactNode } from "react";
import { type LoginUserType, useRefresh } from "../api/refresh";

type ChildrenPropsType = {
    user: LoginUserType | null
}

type PropsType = {
    children: (props: ChildrenPropsType) => ReactNode;
}

export function SessionLoader(props: PropsType) {

    // ログイン状態の復元
    const { data } = useRefresh();

    return props.children({
        user: data
    });
}
