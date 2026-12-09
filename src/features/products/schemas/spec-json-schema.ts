import Ajv, { type ErrorObject, type JSONSchemaType } from "ajv";

export type SpecFieldSchema = {
  type: "object";
  required: string[];
  properties: Record<
    string,
    {
      type: "string" | "number" | "boolean" | "integer";
      title: string;
      description?: string;
      enum?: string[];
      minLength?: number;
      maxLength?: number;
      minimum?: number;
      maximum?: number;
      "x-placeholder"?: string;
      "x-unsupported"?: boolean;
    }
  >;
};

/**
 * Declarative schema for a product specification. The form renderer reads
 * this document; unsupported types are surfaced rather than silently ignored.
 */
export const specJsonSchema: SpecFieldSchema = {
  type: "object",
  required: ["spec_name", "spec_value"],
  properties: {
    spec_name: {
      type: "string",
      title: "Especificação",
      description: "Escolha uma especificação existente ou introduza uma nova.",
      minLength: 1,
      maxLength: 80,
      "x-placeholder": "ex.: Peso",
    },
    spec_value: {
      type: "string",
      title: "Valor",
      description: "O valor medido ou descritivo.",
      minLength: 1,
      maxLength: 200,
      "x-placeholder": "ex.: 1,5",
    },
    spec_unit: {
      type: "string",
      title: "Unidade",
      description: "Unidade de medida opcional.",
      maxLength: 24,
      "x-placeholder": "ex.: kg",
    },
  },
};

const ajv = new Ajv({ allErrors: true, strict: false });
const validate = ajv.compile(specJsonSchema as unknown as JSONSchemaType<unknown>);

export type SpecValidationResult =
  | { valid: true }
  | { valid: false; fieldErrors: Record<string, string> };

function messageFor(error: ErrorObject): string {
  switch (error.keyword) {
    case "required":
      return "Este campo é obrigatório.";
    case "minLength":
      return "Este campo não pode estar vazio.";
    case "maxLength":
      return "Este valor é demasiado longo.";
    default:
      return error.message ?? "Valor inválido.";
  }
}

export function validateSpecWithJsonSchema(value: unknown): SpecValidationResult {
  const valid = validate(value);
  if (valid) return { valid: true };
  const fieldErrors: Record<string, string> = {};
  for (const error of validate.errors ?? []) {
    const field = error.instancePath.replace(/^\//, "") || error.params?.missingProperty || "form";
    if (typeof field === "string" && !fieldErrors[field]) {
      fieldErrors[field] = messageFor(error);
    }
  }
  return { valid: false, fieldErrors };
}

export function assertSupportedSchema(schema: SpecFieldSchema): string[] {
  const unsupported: string[] = [];
  for (const [key, property] of Object.entries(schema.properties)) {
    if (property["x-unsupported"]) unsupported.push(key);
    if (!["string", "number", "integer", "boolean"].includes(property.type)) {
      unsupported.push(key);
    }
  }
  return unsupported;
}
