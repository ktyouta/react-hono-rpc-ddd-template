import { MdRefresh, MdWifiOff } from 'react-icons/md';
import { IconTextButton } from '../../ui/icon-text-button/icon-text-button';

type PropsType = {
    onRetry: () => void;
}

/**
 * 通信エラー画面（サーバーに接続できず、画面を表示できない場合に全画面で表示する）
 */
export function ConnectionErrorScreen(props: PropsType) {
    return (
        <div className="flex min-h-dvh w-full flex-col items-center justify-center gap-6 px-4 py-8 text-center">
            <div className="flex flex-col items-center gap-2">
                <MdWifiOff className="text-[40px] text-danger" />
                <h1 className="text-xl font-bold">
                    通信エラーが発生しました
                </h1>
                <p className="max-w-md">
                    通信環境を確認し、しばらくしてから再度お試しください。
                </p>
            </div>
            <IconTextButton
                icon={MdRefresh}
                onClick={props.onRetry}
            >
                再試行
            </IconTextButton>
        </div>
    );
}
