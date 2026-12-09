"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { PaginatedUsers, User } from "@/types/domain";
import { browserFetch } from "@/lib/api/browser";
import { queryKeys } from "@/lib/query/query-client";
import type { UpdateUserInput } from "@/features/users/services/users.service";

export function useUsers(page: number, enabled = true, initialData?: PaginatedUsers) {
  return useQuery({
    queryKey: queryKeys.users.list(page),
    queryFn: () => browserFetch<PaginatedUsers>(`/api/users?page=${page}`),
    enabled,
    initialData: page === 1 ? initialData : undefined,
    placeholderData: (previous) => previous,
  });
}

export function useUserSearch(query: string, page: number, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.users.search(query, page),
    queryFn: () =>
      browserFetch<PaginatedUsers>(
        `/api/users/search?q=${encodeURIComponent(query)}&page=${page}`,
      ),
    enabled: enabled && query.trim().length > 0,
    placeholderData: (previous) => previous,
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, patch }: { userId: string; patch: UpdateUserInput }) =>
      browserFetch<void>(`/api/users/${encodeURIComponent(userId)}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) =>
      browserFetch<void>(`/api/users/${encodeURIComponent(userId)}`, { method: "DELETE" }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
    },
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Record<string, unknown>) =>
      browserFetch<User>("/api/users", { method: "POST", body: JSON.stringify(input) }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
    },
  });
}
