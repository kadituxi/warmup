import "server-only";
import { apiFetch, parseResponse, toQueryString } from "@/lib/api/client";
import {
  paginatedUsersSchema,
  userSchema,
  type PaginatedUsers,
  type User,
} from "@/types/domain";
import type { RegisterInput } from "@/features/auth/services/auth.service";

export type UpdateUserInput = Partial<{
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  dob: string;
  address: Partial<{
    street: string;
    house_number: string;
    city: string;
    state: string;
    country: string;
    postal_code: string;
  }>;
  enabled: boolean;
}>;

export const usersService = {
  async list(token: string, page = 1): Promise<PaginatedUsers> {
    const payload = await apiFetch<unknown>(`/users${toQueryString({ page })}`, { token });
    return parseResponse(paginatedUsersSchema, payload, "user list");
  },

  async search(token: string, query: string, page = 1): Promise<PaginatedUsers> {
    const payload = await apiFetch<unknown>(
      `/users/search${toQueryString({ q: query, page })}`,
      { token },
    );
    return parseResponse(paginatedUsersSchema, payload, "user search");
  },

  async get(token: string, userId: string): Promise<User> {
    const payload = await apiFetch<unknown>(`/users/${encodeURIComponent(userId)}`, { token });
    return parseResponse(userSchema, payload, "user");
  },

  async create(input: RegisterInput): Promise<User> {
    const payload = await apiFetch<unknown>("/users/register", {
      method: "POST",
      body: input,
    });
    return parseResponse(userSchema, payload, "user creation");
  },

  async update(token: string, userId: string, input: UpdateUserInput): Promise<void> {
    await apiFetch<void>(`/users/${encodeURIComponent(userId)}`, {
      method: "PATCH",
      body: input,
      token,
    });
  },

  async remove(token: string, userId: string): Promise<void> {
    await apiFetch<void>(`/users/${encodeURIComponent(userId)}`, {
      method: "DELETE",
      token,
    });
  },

  async allWithMeta(
    token: string,
    maxPages = 6,
  ): Promise<{ data: User[]; total: number; complete: boolean }> {
    const first = await this.list(token, 1);
    const pages = Math.min(first.last_page, maxPages);
    if (pages <= 1) {
      return { data: first.data, total: first.total, complete: first.last_page <= maxPages };
    }
    const rest = await Promise.all(
      Array.from({ length: pages - 1 }, (_, index) => this.list(token, index + 2)),
    );
    return {
      data: [...first.data, ...rest.flatMap((page) => page.data)],
      total: first.total,
      complete: first.last_page <= maxPages,
    };
  },
};
