import { paths } from '@/config/paths';
import { useErrorBoundary } from 'react-error-boundary';
import { MdErrorOutline, MdHome } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import { IconTextButton } from '../../ui/icon-text-button/icon-text-button';

export function Errors() {

    // ルーティング用
    const navigate = useNavigate();
    // ErrorBoundaryリセット用
    const { resetBoundary } = useErrorBoundary();

    return (
        <div className="flex min-h-dvh w-full flex-col items-center justify-center gap-6 px-4 py-8 text-center">
            <div className="flex flex-col items-center gap-2">
                <MdErrorOutline className="text-[40px] text-danger" />
                <h5 className="text-xl font-bold">
                    エラーが発生しました
                </h5>
                <p>
                    ホームに戻るか、時間をおいて再試行してください。
                </p>
            </div>
            <IconTextButton
                icon={MdHome}
                onClick={() => {
                    resetBoundary();
                    navigate(`${paths.home.path}`);
                }}
            >
                ホームに戻る
            </IconTextButton>
        </div>
    );
}
