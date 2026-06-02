import { showErrorToast, showSuccessToast } from '@/lib/toast';
import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import type { ApiErrorType } from './apiClient';

const isApiError = (error: unknown): error is ApiErrorType => {
  return typeof error === 'object' && error !== null && 'message' in error;
};

const hasSuccessMessage = (data: unknown): data is { message?: string } => {
  return typeof data === 'object' && data !== null && 'message' in data;
};

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => {
      if (isApiError(error) && error.message) {
        showErrorToast(error.message);
      }
    },
  }),

  mutationCache: new MutationCache({
    onError: (error) => {
      if (isApiError(error) && error.message) {
        showErrorToast(error.message);
      }
    },

    onSuccess: (data) => {
      if (hasSuccessMessage(data)) {
        showSuccessToast(data.message ?? 'عملیات موفق بود');
      }
    },
  }),

  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 60_000,
      gcTime: 5 * 60_000,
    },
    mutations: {
      retry: 0,
    },
  },
});
