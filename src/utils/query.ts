import { QueryClient } from "@tanstack/react-query";
import { queryDetails } from "../constants/query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: queryDetails.retry,
      staleTime: queryDetails.staleTime,
      refetchOnWindowFocus: queryDetails.refetchOnWindowFocus,
    },
  },
});
