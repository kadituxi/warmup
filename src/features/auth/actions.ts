"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ValidationError } from "yup";
import { authService, type ChangePasswordInput } from "@/features/auth/services/auth.service";
import { usersService } from "@/features/users/services/users.service";
import {
  forgotPasswordSchema,
  loginSchema,
  profileSchema,
  registerSchema,
  zodFieldErrors,
} from "@/features/auth/schemas/auth.schema";
import { changePasswordSchema } from "@/features/auth/schemas/change-password.schema";
import { ApiError, errorMessage, isApiError } from "@/lib/api/errors";
import { clearSession, readSession, requireApiSession, writeSession } from "@/lib/auth/session";

export type ActionResult = {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
  autoLogin?: boolean;
};

function flattenAddressErrors(fieldErrors: Record<string, string>): Record<string, string> {
  const output: Record<string, string> = {};
  for (const [field, message] of Object.entries(fieldErrors)) {
    output[field.replace(/^address\./, "")] = message;
  }
  return output;
}

function mapAuthError(error: unknown): ActionResult {
  if (isApiError(error)) {
    if (error.status === 401) {
      return {
        ok: false,
        message: "O e-mail ou a palavra-passe estão incorretos.",
        fieldErrors: { email: "Verifique o e-mail e a palavra-passe." },
      };
    }
    if (error.status === 423) {
      return {
        ok: false,
        message: "Esta conta está temporariamente bloqueada após demasiadas tentativas. Tente mais tarde.",
      };
    }
    if (error.fieldErrors) {
      return {
        ok: false,
        message: error.message,
        fieldErrors: flattenAddressErrors(error.fieldErrors),
      };
    }
    return { ok: false, message: error.message };
  }
  return { ok: false, message: errorMessage(error) };
}

export async function loginAction(input: unknown): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, fieldErrors: zodFieldErrors(parsed.error) };
  }

  try {
    const result = await authService.login(parsed.data.email.trim(), parsed.data.password);
    await writeSession(result.access_token, result.expires_in);
    return { ok: true, autoLogin: true };
  } catch (error) {
    return mapAuthError(error);
  }
}

export async function registerAction(input: unknown): Promise<ActionResult> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, fieldErrors: zodFieldErrors(parsed.error) };
  }

  const values = parsed.data;
  try {
    await authService.register({
      first_name: values.first_name,
      last_name: values.last_name,
      email: values.email,
      password: values.password,
      phone: values.phone || undefined,
      dob: values.dob || undefined,
      address: {
        street: values.street || undefined,
        house_number: values.house_number || undefined,
        city: values.city || undefined,
        state: values.state || undefined,
        country: values.country || undefined,
        postal_code: values.postal_code || undefined,
      },
    });
  } catch (error) {
    if (isApiError(error) && error.fieldErrors) {
      const fieldErrors = { ...error.fieldErrors };
      if (fieldErrors.password) {
        fieldErrors.password = "Escolha uma palavra-passe mais forte que não tenha aparecido em fugas de dados.";
      }
      return {
        ok: false,
        message: error.message,
        fieldErrors: flattenAddressErrors(fieldErrors),
      };
    }
    return mapAuthError(error);
  }

  try {
    const result = await authService.login(values.email, values.password);
    await writeSession(result.access_token, result.expires_in);
    return { ok: true, message: "Conta criada. Bem-vindo ao Toolshop.", autoLogin: true };
  } catch {
    return {
      ok: true,
      message: "Conta criada. Inicie sessão com as suas novas credenciais.",
      autoLogin: false,
    };
  }
}

export async function logoutAction(): Promise<void> {
  const session = await readSession();
  if (session) {
    try {
      await authService.logout(session.token);
    } catch {
      // Logout is best-effort: the local session must be cleared regardless.
    }
  }
  await clearSession();
  redirect("/login");
}

export async function forgotPasswordAction(input: unknown): Promise<ActionResult> {
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, fieldErrors: zodFieldErrors(parsed.error) };
  }

  try {
    await authService.forgotPassword(parsed.data.email.trim());
    return {
      ok: true,
      message: "Se existir uma conta para esse endereço, foi pedida uma ligação de reposição.",
    };
  } catch (error) {
    if (error instanceof ApiError && error.status < 500) {
      return {
        ok: true,
        message: "Se existir uma conta para esse endereço, foi pedida uma ligação de reposição.",
      };
    }
    return { ok: false, message: errorMessage(error) };
  }
}

export async function changePasswordAction(input: ChangePasswordInput): Promise<ActionResult> {
  try {
    const values = await changePasswordSchema.validate(input, { abortEarly: false });
    const { session } = await requireApiSession();
    await authService.changePassword(session.token, {
      current_password: values.current_password,
      new_password: values.new_password,
      new_password_confirmation: values.new_password_confirmation,
    });
    return { ok: true, message: "Palavra-passe atualizada." };
  } catch (error) {
    if (error instanceof ValidationError) {
      const fieldErrors: Record<string, string> = {};
      for (const inner of error.inner) {
        if (inner.path && inner.message && !fieldErrors[inner.path]) {
          fieldErrors[inner.path] = inner.message;
        }
      }
      return { ok: false, fieldErrors };
    }
    if (isApiError(error) && error.fieldErrors) {
      return { ok: false, message: error.message, fieldErrors: error.fieldErrors };
    }
    return { ok: false, message: errorMessage(error) };
  }
}

export async function updateProfileAction(input: unknown): Promise<ActionResult> {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, fieldErrors: zodFieldErrors(parsed.error) };
  }

  try {
    const { session, user } = await requireApiSession();
    const values = parsed.data;
    await usersService.update(session.token, user.id, {
      first_name: values.first_name,
      last_name: values.last_name,
      email: values.email,
      phone: values.phone || "",
      dob: values.dob || undefined,
      address: {
        street: values.street || "",
        house_number: values.house_number || "",
        city: values.city || "",
        state: values.state || "",
        country: values.country || "",
        postal_code: values.postal_code || "",
      },
    });
    revalidatePath("/profile");
    revalidatePath("/dashboard");
    return { ok: true, message: "Perfil atualizado." };
  } catch (error) {
    if (isApiError(error) && error.fieldErrors) {
      return {
        ok: false,
        message: error.message,
        fieldErrors: flattenAddressErrors(error.fieldErrors),
      };
    }
    return { ok: false, message: errorMessage(error) };
  }
}
