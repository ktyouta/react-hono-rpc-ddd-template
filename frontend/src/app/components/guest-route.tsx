import { paths } from "@/config/paths";
import { Navigate, Outlet, useSearchParams } from "react-router-dom";
import { LoginUserContext } from "./login-user-provider";


export function GuestRoute() {

    // ログインユーザー情報
    const loginUser = LoginUserContext.useCtx();
    // ログイン後の移動先
    const [searchParams] = useSearchParams();

    if (loginUser) {
        return (
            <Navigate
                to={paths.login.getRedirectTo(searchParams)}
                replace
            />
        );
    }

    return (
        <Outlet />
    );
}

