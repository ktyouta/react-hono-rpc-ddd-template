import { ConnectionErrorScreen, Errors, InitialLoading } from '@/components';
import { ConnectionError } from '@/lib/errors';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { refreshKeys } from '../api/query-key';
import { AppErrorBoundary } from './app-error-boundary';
import { LoginUserProvider } from './login-user-provider';
import { AppRouter } from './router';
import { SessionLoader } from './session-loader';
import { ThemeProvider } from './theme-provider';

//React-Query用
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
    // オフラインの間も送信を待たせず、通信エラーとしてすぐに画面へ伝える（既定では、通信が戻るまで実行中のままになるため）
    mutations: {
      networkMode: 'always',
    },
  },
});

export function App() {

  return (
    <ThemeProvider>
      <BrowserRouter>
        <ErrorBoundary
          fallbackRender={({ error, resetErrorBoundary }) => {
            if (error instanceof ConnectionError) {
              return <ConnectionErrorScreen onRetry={resetErrorBoundary} />;
            }
            return <Errors />;
          }}
          onReset={() => queryClient.removeQueries({ queryKey: refreshKeys.all })}
        >
          <Suspense
            fallback={<InitialLoading />}
          >
            <QueryClientProvider
              client={queryClient}
            >
              <ToastContainer
                position="top-center"
                autoClose={3000}
              />
              <SessionLoader>
                {({ user }) => (
                  <LoginUserProvider
                    loginUser={user}
                  >
                    <AppErrorBoundary>
                      <AppRouter />
                    </AppErrorBoundary>
                  </LoginUserProvider>
                )}
              </SessionLoader>
              {/* React-query devtool */}
              <ReactQueryDevtools
                initialIsOpen={false}
                buttonPosition='bottom-left'
              />
            </QueryClientProvider>
          </Suspense>
        </ErrorBoundary>
      </BrowserRouter>
    </ThemeProvider>
  )
}