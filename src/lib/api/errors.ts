export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors?: Record<string, string>;
  readonly code?: string;

  constructor(
    status: number,
    message: string,
    options?: { fieldErrors?: Record<string, string>; code?: string },
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = options?.fieldErrors;
    this.code = options?.code;
  }

  get isUnauthorized() {
    return this.status === 401;
  }

  get isForbidden() {
    return this.status === 403;
  }

  get isNotFound() {
    return this.status === 404;
  }

  get isConflict() {
    return this.status === 409;
  }

  get isValidation() {
    return this.status === 422;
  }
}

const STATUS_MESSAGES: Record<number, string> = {
  400: "O pedido não pôde ser processado.",
  401: "A sua sessão expirou. Inicie sessão novamente.",
  403: "Não tem permissão para executar esta ação.",
  404: "O registo pedido não foi encontrado.",
  405: "Esta operação não é suportada pela API.",
  409: "Este registo entra em conflito com dados existentes.",
  415: "O formato do pedido não é suportado.",
  422: "Reveja os campos assinalados.",
  423: "Esta conta está temporariamente bloqueada.",
  429: "Demasiados pedidos. Aguarde um momento e tente novamente.",
  500: "O serviço Toolshop encontrou um erro.",
  502: "O serviço Toolshop devolveu uma resposta inesperada.",
  503: "O serviço Toolshop está temporariamente indisponível.",
};

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Laravel validation errors arrive as `{ field: ["message", ...] }`.
 * Everything else is normalised into a safe, user-facing message.
 */
export function normaliseApiError(status: number, body: unknown): ApiError {
  const fallback = STATUS_MESSAGES[status] ?? "Algo correu mal. Tente novamente.";

  if (!isRecord(body)) {
    return new ApiError(status, fallback);
  }

  if (status === 422) {
    const fieldErrors: Record<string, string> = {};
    for (const [field, messages] of Object.entries(body)) {
      if (Array.isArray(messages) && typeof messages[0] === "string") {
        fieldErrors[field] = messages[0];
      } else if (typeof messages === "string") {
        fieldErrors[field] = messages;
      }
    }
    const firstMessage = Object.values(fieldErrors)[0];
    return new ApiError(status, firstMessage ?? fallback, { fieldErrors });
  }

  if (typeof body.message === "string" && body.message.trim()) {
    return new ApiError(status, body.message, { code: String(body.error ?? "") || undefined });
  }

  if (typeof body.error === "string" && body.error.trim()) {
    return new ApiError(status, body.error, { code: body.error });
  }

  return new ApiError(status, fallback);
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function errorMessage(error: unknown): string {
  if (isApiError(error)) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return "Algo correu mal. Tente novamente.";
}
