import { MdRefresh, MdWifiOff } from 'react-icons/md';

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
            <button
                type="button"
                onClick={props.onRetry}
                className="flex items-center gap-1 px-4 py-2 text-xl text-accent hover:opacity-80"
            >
                <MdRefresh className="text-2xl" />
                <span className="underline">
                    再試行
                </span>
            </button>
        </div>
    );
}
