import { paths } from "@/config/paths";
import { MdHome, MdReportProblem } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { IconTextButton } from "../../ui/icon-text-button/icon-text-button";

export function NotFound() {

    // ルーティング用
    const navigate = useNavigate();

    return (
        <div className="flex min-h-dvh w-full flex-col items-center justify-center gap-6 px-4 py-8 text-center">
            <div className="flex flex-col items-center gap-2">
                <MdReportProblem className="text-[40px] text-ink-sub" />
                <h3 className="text-xl font-bold">
                    404
                </h3>
                <p>
                    お探しのページは存在しないか、移動しました。
                </p>
            </div>
            <IconTextButton
                icon={MdHome}
                onClick={() => {
                    navigate(`${paths.home.path}`);
                }}
            >
                ホームに戻る
            </IconTextButton>
        </div>
    );
}
