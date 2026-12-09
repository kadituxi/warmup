"use client";

import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from "react";
import {
  emptyWizardValues,
  productClassificationSchema,
  productDetailsSchema,
  productOptionsSchema,
  specDraftListSchema,
  type ProductWizardValues,
  type SpecDraft,
} from "@/features/products/schemas/product.schema";
import { validateSpecWithJsonSchema } from "@/features/products/schemas/spec-json-schema";
import { zodFieldErrors } from "@/lib/validation/zod";

export const WIZARD_STEPS = [
  { id: "details", label: "Detalhes", description: "Nome, descrição e preço" },
  { id: "classification", label: "Classificação", description: "Marca e categoria" },
  { id: "presentation", label: "Imagem e opções", description: "Imagem, aluguer e CO₂" },
  { id: "specifications", label: "Especificações", description: "Atributos técnicos" },
  { id: "review", label: "Revisão", description: "Confirmar e publicar" },
] as const;

export type WizardStepId = (typeof WIZARD_STEPS)[number]["id"];

export type WizardState = {
  step: number;
  values: ProductWizardValues;
  specs: SpecDraft[];
  errors: Record<string, string>;
  specErrors: Record<string, Record<string, string>>;
};

export type WizardAction =
  | { type: "SET_FIELD"; field: keyof ProductWizardValues; value: string | boolean }
  | { type: "SET_STEP"; step: number }
  | { type: "SET_ERRORS"; errors: Record<string, string> }
  | { type: "SET_SPEC_ERRORS"; errors: Record<string, Record<string, string>> }
  | { type: "ADD_SPEC"; spec: SpecDraft }
  | { type: "UPDATE_SPEC"; id: string; patch: Partial<Omit<SpecDraft, "id">> }
  | { type: "REMOVE_SPEC"; id: string }
  | { type: "RESET"; values?: ProductWizardValues };

function reducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case "SET_FIELD":
      return {
        ...state,
        values: { ...state.values, [action.field]: action.value },
        errors: { ...state.errors, [action.field]: "" },
      };
    case "SET_STEP":
      return { ...state, step: Math.max(0, Math.min(action.step, WIZARD_STEPS.length - 1)) };
    case "SET_ERRORS":
      return { ...state, errors: action.errors };
    case "SET_SPEC_ERRORS":
      return { ...state, specErrors: action.errors };
    case "ADD_SPEC":
      return { ...state, specs: [...state.specs, action.spec] };
    case "UPDATE_SPEC":
      return {
        ...state,
        specs: state.specs.map((spec) =>
          spec.id === action.id ? { ...spec, ...action.patch } : spec,
        ),
        specErrors: { ...state.specErrors, [action.id]: {} },
      };
    case "REMOVE_SPEC": {
      const specErrors = { ...state.specErrors };
      delete specErrors[action.id];
      return { ...state, specs: state.specs.filter((spec) => spec.id !== action.id), specErrors };
    }
    case "RESET":
      return createInitialState(action.values);
    default:
      return state;
  }
}

function createInitialState(values?: ProductWizardValues): WizardState {
  return {
    step: 0,
    values: values ?? emptyWizardValues,
    specs: [],
    errors: {},
    specErrors: {},
  };
}

export function createSpecDraft(): SpecDraft {
  return {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `spec-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    spec_name: "",
    spec_value: "",
    spec_unit: "",
  };
}

export type WizardContextValue = {
  state: WizardState;
  dispatch: Dispatch<WizardAction>;
  setField: (field: keyof ProductWizardValues, value: string | boolean) => void;
  addSpec: () => void;
  updateSpec: (id: string, patch: Partial<Omit<SpecDraft, "id">>) => void;
  removeSpec: (id: string) => void;
  validateCurrentStep: () => boolean;
  next: () => boolean;
  back: () => void;
  reset: () => void;
};

const WizardContext = createContext<WizardContextValue | null>(null);

export function useProductWizard(): WizardContextValue {
  const context = useContext(WizardContext);
  if (!context) throw new Error("useProductWizard must be used inside ProductWizardProvider");
  return context;
}

export function validateStep(step: number, state: WizardState): {
  errors: Record<string, string>;
  specErrors: Record<string, Record<string, string>>;
} {
  const id = WIZARD_STEPS[step]?.id;
  if (id === "details") {
    const result = productDetailsSchema.safeParse(state.values);
    return { errors: result.success ? {} : zodFieldErrors(result.error), specErrors: {} };
  }
  if (id === "classification") {
    const result = productClassificationSchema.safeParse(state.values);
    return { errors: result.success ? {} : zodFieldErrors(result.error), specErrors: {} };
  }
  if (id === "presentation") {
    const result = productOptionsSchema.safeParse(state.values);
    return { errors: result.success ? {} : zodFieldErrors(result.error), specErrors: {} };
  }
  if (id === "specifications") {
    const specErrors: Record<string, Record<string, string>> = {};
    const result = specDraftListSchema.safeParse(state.specs);
    if (!result.success) {
      for (const issue of result.error.issues) {
        const [index, field] = issue.path;
        if (typeof index === "number" && typeof field === "string") {
          const spec = state.specs[index];
          if (spec) {
            specErrors[spec.id] = { ...specErrors[spec.id], [field]: issue.message };
          }
        }
      }
    }
    for (const spec of state.specs) {
      const jsonResult = validateSpecWithJsonSchema(spec);
      if (!jsonResult.valid) {
        specErrors[spec.id] = { ...specErrors[spec.id], ...jsonResult.fieldErrors };
      }
    }
    return { errors: {}, specErrors };
  }
  return { errors: {}, specErrors: {} };
}

export function ProductWizardProvider({
  children,
  initialValues,
}: {
  children: ReactNode;
  initialValues?: ProductWizardValues;
}) {
  const [state, dispatch] = useReducer(reducer, initialValues, createInitialState);

  const value = useMemo<WizardContextValue>(
    () => ({
      state,
      dispatch,
      setField: (field, fieldValue) => dispatch({ type: "SET_FIELD", field, value: fieldValue }),
      addSpec: () => dispatch({ type: "ADD_SPEC", spec: createSpecDraft() }),
      updateSpec: (id, patch) => dispatch({ type: "UPDATE_SPEC", id, patch }),
      removeSpec: (id) => dispatch({ type: "REMOVE_SPEC", id }),
      validateCurrentStep: () => {
        const { errors, specErrors } = validateStep(state.step, state);
        dispatch({ type: "SET_ERRORS", errors });
        dispatch({ type: "SET_SPEC_ERRORS", errors: specErrors });
        return Object.keys(errors).length === 0 && Object.keys(specErrors).length === 0;
      },
      next: () => {
        const { errors, specErrors } = validateStep(state.step, state);
        dispatch({ type: "SET_ERRORS", errors });
        dispatch({ type: "SET_SPEC_ERRORS", errors: specErrors });
        if (Object.keys(errors).length > 0 || Object.keys(specErrors).length > 0) return false;
        dispatch({ type: "SET_STEP", step: state.step + 1 });
        return true;
      },
      back: () => dispatch({ type: "SET_STEP", step: state.step - 1 }),
      reset: () => dispatch({ type: "RESET" }),
    }),
    [state],
  );

  return <WizardContext.Provider value={value}>{children}</WizardContext.Provider>;
}
