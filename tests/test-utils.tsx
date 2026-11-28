import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, type RenderOptions } from '@testing-library/react-native';
import type { PropsWithChildren, ReactElement } from 'react';

type TestRenderOptions = Omit<RenderOptions, 'wrapper'>;

export async function renderWithProviders(
  ui: ReactElement,
  options?: TestRenderOptions,
) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  function Wrapper({ children }: PropsWithChildren) {
    return (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    );
  }

  const result = await render(ui, { ...options, wrapper: Wrapper });
  return { ...result, queryClient };
}
