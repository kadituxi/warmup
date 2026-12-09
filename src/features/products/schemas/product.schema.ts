import { z } from "zod";

export const CO2_RATINGS = ["A", "B", "C", "D", "E"] as const;

export const productDetailsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Indique o nome do produto.")
    .max(160, "O nome do produto deve ter no máximo 160 caracteres."),
  description: z
    .string()
    .trim()
    .max(4000, "A descrição deve ter no máximo 4000 caracteres.")
    .optional()
    .or(z.literal("")),
  price: z
    .string()
    .trim()
    .min(1, "Indique um preço.")
    .refine(
      (value) => Number.isFinite(Number(value)) && Number(value) > 0,
      "Indique um preço superior a zero.",
    )
    .refine((value) => Number(value) <= 1_000_000, "O preço é irrealisticamente alto."),
});

export const productClassificationSchema = z.object({
  brand_id: z.string().min(1, "Selecione uma marca."),
  category_id: z.string().min(1, "Selecione uma categoria."),
});

export const productOptionsSchema = z.object({
  product_image_id: z.string().min(1, "Selecione uma imagem do produto."),
  is_location_offer: z.boolean(),
  is_rental: z.boolean(),
  co2_rating: z.enum(CO2_RATINGS).optional().or(z.literal("")),
});

export const productWizardSchema = productDetailsSchema
  .merge(productClassificationSchema)
  .merge(productOptionsSchema);

export type ProductWizardValues = {
  name: string;
  description: string;
  price: string;
  brand_id: string;
  category_id: string;
  product_image_id: string;
  is_location_offer: boolean;
  is_rental: boolean;
  co2_rating: string;
};

export type SpecDraft = {
  id: string;
  spec_name: string;
  spec_value: string;
  spec_unit: string;
};

export const specDraftSchema = z.object({
  spec_name: z.string().trim().min(1, "Escolha o nome da especificação."),
  spec_value: z.string().trim().min(1, "Indique um valor."),
  spec_unit: z.string().trim().max(24, "A unidade deve ter no máximo 24 caracteres.").optional(),
});

export const specDraftListSchema = z.array(specDraftSchema);

export const productEditSchema = productWizardSchema;

export type ProductEditValues = z.infer<typeof productEditSchema>;

export const emptyWizardValues: ProductWizardValues = {
  name: "",
  description: "",
  price: "",
  brand_id: "",
  category_id: "",
  product_image_id: "",
  is_location_offer: false,
  is_rental: false,
  co2_rating: "",
};
