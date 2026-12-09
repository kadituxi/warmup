import "server-only";
import { apiFetch, parseResponse, toQueryString } from "@/lib/api/client";
import {
  loginResponseSchema,
  refreshResponseSchema,
  userSchema,
  type LoginResponse,
  type User,
} from "@/types/domain";
import type { z } from "zod";

export type RegisterInput = {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  phone?: string;
  dob?: string;
  address?: {
    street?: string;
    house_number?: string;
    city?: string;
    state?: string;
    country?: string;
    postal_code?: string;
  };
};

export type ChangePasswordInput = {
  current_password: string;
  new_password: string;
  new_password_confirmation: string;
};

export const authService = {
  async login(email: string, password: string): Promise<LoginResponse> {
    const payload = await apiFetch<unknown>("/users/login", {
      method: "POST",
      body: { email, password },
    });
    return parseResponse(loginResponseSchema, payload, "login");
  },

  async me(token: string): Promise<User> {
    const payload = await apiFetch<unknown>("/users/me", { token });
    return parseResponse(userSchema, payload, "current user");
  },

  async refresh(token: string): Promise<z.infer<typeof refreshResponseSchema>> {
    const payload = await apiFetch<unknown>("/users/refresh", { token });
    return parseResponse(refreshResponseSchema, payload, "token refresh");
  },

  async logout(token: string): Promise<void> {
    await apiFetch<void>("/users/logout", { token });
  },

  async register(input: RegisterInput): Promise<User> {
    const payload = await apiFetch<unknown>("/users/register", {
      method: "POST",
      body: input,
    });
    return parseResponse(userSchema, payload, "registration");
  },

  async forgotPassword(email: string): Promise<void> {
    await apiFetch<void>("/users/forgot-password", {
      method: "POST",
      body: { email },
    });
  },

  async changePassword(token: string, input: ChangePasswordInput): Promise<void> {
    await apiFetch<void>("/users/change-password", {
      method: "POST",
      body: input,
      token,
    });
  },

  async searchUsers(token: string, query: string, page = 1): Promise<unknown> {
    return apiFetch<unknown>(`/users/search${toQueryString({ q: query, page })}`, { token });
  },
};
