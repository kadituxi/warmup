"use client";

import { useMemo, useState } from "react";
import NextLink from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import FormControlLabel from "@mui/material/FormControlLabel";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Stepper from "@mui/material/Stepper";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { AppBreadcrumbs } from "@/components/ui/app-breadcrumbs";
import { AppButton } from "@/components/ui/app-button";
import { AppStatusBadge } from "@/components/ui/app-status-badge";
import { useToast } from "@/components/feedback/toast-provider";
import {
  useCreateProduct,
  useReferenceData,
} from "@/features/products/hooks/use-products";
import { flattenCategories } from "@/features/products/lib/categories";
import { CO2_RATINGS } from "@/features/products/schemas/product.schema";
import {
  WIZARD_STEPS,
  ProductWizardProvider,
  useProductWizard,
  validateStep,
} from "@/features/products/wizard/wizard-context";
import { browserFetch } from "@/lib/api/browser";
import { formatCurrency } from "@/lib/format";
import { productImageUrl } from "@/lib/product-image";
import type { ProductRequest } from "@/types/domain";

export function ProductWizard() {
  return (
    <ProductWizardProvider>
      <WizardBody />
    </ProductWizardProvider>
  );
}

function WizardBody() {
  const router = useRouter();
  const { notify } = useToast();
  const { state, dispatch, setField, addSpec, updateSpec, removeSpec, next, back } =
    useProductWizard();
  const reference = useReferenceData();
  const createProduct = useCreateProduct();
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const brands = reference.data?.brands ?? [];
  const images = reference.data?.images ?? [];
  const specNames = reference.data?.specNames ?? [];
  const categories = useMemo(
    () => flattenCategories(reference.data?.categories ?? []),
    [reference.data],
  );

  const step = WIZARD_STEPS[state.step] ?? WIZARD_STEPS[0];
  const values = state.values;
  const selectedImage = images.find((entry) => entry.id === values.product_image_id);
  const imageUrl = productImageUrl(selectedImage?.file_name);
  const brandName = brands.find((brand) => brand.id === values.brand_id)?.name;
  const categoryName = categories.find((category) => category.id === values.category_id)?.name;

  const publish = async () => {
    setFormError(null);
    const errors: Record<string, string> = {};
    const specErrors: Record<string, Record<string, string>> = {};
    let firstInvalid = -1;
    for (let index = 0; index < WIZARD_STEPS.length - 1; index += 1) {
      const result = validateStep(index, state);
      if (Object.keys(result.errors).length > 0) {
        Object.assign(errors, result.errors);
        if (firstInvalid < 0) firstInvalid = index;
      }
      if (Object.keys(result.specErrors).length > 0) {
        Object.assign(specErrors, result.specErrors);
        if (firstInvalid < 0) firstInvalid = index;
      }
    }

    if (firstInvalid >= 0) {
      dispatch({ type: "SET_ERRORS", errors });
      dispatch({ type: "SET_SPEC_ERRORS", errors: specErrors });
      dispatch({ type: "SET_STEP", step: firstInvalid });
      setFormError("Reveja os campos assinalados antes de publicar.");
      return;
    }

    setSubmitting(true);
    try {
      const input: ProductRequest = {
        name: values.name.trim(),
        description: values.description.trim() || undefined,
        price: Number(values.price),
        category_id: values.category_id,
        brand_id: values.brand_id,
        product_image_id: values.product_image_id,
        is_location_offer: values.is_location_offer,
        is_rental: values.is_rental,
        co2_rating: values.co2_rating || undefined,
      };
      const product = await createProduct.mutateAsync(input);

      let specFailures = 0;
      for (const spec of state.specs) {
        try {
          await browserFetch(`/api/products/${encodeURIComponent(product.id)}/specs`, {
            method: "POST",
            body: JSON.stringify({
              spec_name: spec.spec_name,
              spec_value: spec.spec_value,
              spec_unit: spec.spec_unit || undefined,
            }),
          });
        } catch {
          specFailures += 1;
        }
      }

      if (specFailures > 0) {
        notify(
          `Produto criado. ${specFailures} especificação(ões) não foram guardadas.`,
          "warning",
        );
      } else {
        notify("Produto criado com sucesso.");
      }
      router.push(`/products/${product.id}`);
      router.refresh();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Não foi possível criar o produto.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const errors = state.errors;
  const specErrors = state.specErrors;

  return (
    <Box className="toolshop-rise">
      <AppBreadcrumbs
        items={[
          { label: "Operações" },
          { label: "Produtos", href: "/products" },
          { label: "Novo produto" },
        ]}
      />

      <Box
        sx={{
          mt: 2,
          mb: 4,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 3,
          flexWrap: "wrap",
        }}
      >
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, mb: 1.25 }}>
            <Box aria-hidden sx={{ width: 24, height: "1px", bgcolor: "primary.main" }} />
            <Typography variant="overline" color="primary.main">
              Catálogo
            </Typography>
          </Box>
          <Typography variant="h1" component="h1" id="page-title">
            Novo produto
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1, maxWidth: 560 }}>
            Cinco passos para publicar uma nova entrada no catálogo. Pode voltar atrás em
            qualquer momento sem perder o que já preencheu.
          </Typography>
        </Box>
        <Button component={NextLink} href="/products" variant="outlined" size="small">
          Cancelar
        </Button>
      </Box>

      <Paper
        variant="outlined"
        sx={{ borderColor: "toolshop.border", p: { xs: 2, md: 2.5 }, mb: 3, borderRadius: "4px" }}
      >
        <Box sx={{ display: { xs: "none", sm: "block" } }}>
          <Stepper activeStep={state.step} alternativeLabel>
            {WIZARD_STEPS.map((entry) => (
              <Step key={entry.id}>
                <StepLabel>{entry.label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Box>
        <Box sx={{ display: { xs: "flex", sm: "none" }, alignItems: "baseline", justifyContent: "space-between", gap: 2 }}>
          <Typography sx={{ fontSize: "0.8125rem", fontWeight: 600 }}>{step.label}</Typography>
          <Typography variant="caption" color="text.secondary">
            Passo {state.step + 1} de {WIZARD_STEPS.length}
          </Typography>
        </Box>
      </Paper>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1.6fr) minmax(0, 1fr)" },
          gap: { xs: 3, md: 4 },
          alignItems: "start",
        }}
      >
        <Paper
          variant="outlined"
          sx={{ borderColor: "toolshop.border", p: { xs: 2.5, md: 3.5 }, borderRadius: "4px" }}
        >
          <Typography variant="h2" component="h2" sx={{ fontSize: "1.5rem" }}>
            {step.label}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 3 }}>
            {step.description}
          </Typography>

          {formError ? (
            <Alert severity="error" sx={{ mb: 2.5 }}>
              {formError}
            </Alert>
          ) : null}

          {state.step === 0 ? (
            <Box sx={{ display: "grid", gap: 2 }}>
              <TextField
                label="Nome do produto"
                value={values.name}
                onChange={(event) => setField("name", event.target.value)}
                required
                error={Boolean(errors.name)}
                helperText={errors.name}
              />
              <TextField
                label="Descrição"
                value={values.description}
                onChange={(event) => setField("description", event.target.value)}
                multiline
                minRows={4}
                helperText={errors.description ?? "Até 4000 caracteres."}
              />
              <TextField
                label="Preço (€)"
                type="number"
                value={values.price}
                onChange={(event) => setField("price", event.target.value)}
                required
                error={Boolean(errors.price)}
                helperText={errors.price}
                slotProps={{ htmlInput: { min: 0, step: "0.01" } }}
              />
            </Box>
          ) : null}

          {state.step === 1 ? (
            <Box sx={{ display: "grid", gap: 2 }}>
              <TextField
                select
                label="Marca"
                value={values.brand_id}
                onChange={(event) => setField("brand_id", event.target.value)}
                required
                error={Boolean(errors.brand_id)}
                helperText={errors.brand_id ?? (reference.isLoading ? "A carregar marcas…" : undefined)}
              >
                {brands.map((brand) => (
                  <MenuItem key={brand.id} value={brand.id}>
                    {brand.name}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Categoria"
                value={values.category_id}
                onChange={(event) => setField("category_id", event.target.value)}
                required
                error={Boolean(errors.category_id)}
                helperText={errors.category_id}
              >
                {categories.map((category) => (
                  <MenuItem key={category.id} value={category.id}>
                    {`${"\u00A0\u00A0".repeat(category.depth)}${category.name}`}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
          ) : null}

          {state.step === 2 ? (
            <Box sx={{ display: "grid", gap: 2 }}>
              <TextField
                select
                label="Imagem"
                value={values.product_image_id}
                onChange={(event) => setField("product_image_id", event.target.value)}
                required
                error={Boolean(errors.product_image_id)}
                helperText={errors.product_image_id}
              >
                {images.map((entry) => (
                  <MenuItem key={entry.id} value={entry.id}>
                    {entry.title || entry.file_name}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Classificação CO₂"
                value={values.co2_rating}
                onChange={(event) => setField("co2_rating", event.target.value)}
              >
                <MenuItem value="">Sem classificação</MenuItem>
                {CO2_RATINGS.map((rating) => (
                  <MenuItem key={rating} value={rating}>
                    {rating}
                  </MenuItem>
                ))}
              </TextField>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={values.is_rental}
                      onChange={(event) => setField("is_rental", event.target.checked)}
                    />
                  }
                  label="Disponível para aluguer"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={values.is_location_offer}
                      onChange={(event) => setField("is_location_offer", event.target.checked)}
                    />
                  }
                  label="Serviço ao domicílio"
                />
              </Box>
            </Box>
          ) : null}

          {state.step === 3 ? (
            <Box>
              <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 1.5 }}>
                <Button size="small" variant="outlined" startIcon={<AddIcon sx={{ fontSize: 16 }} />} onClick={addSpec}>
                  Adicionar
                </Button>
              </Box>
              {state.specs.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  Nenhuma especificação adicionada. Este passo é opcional.
                </Typography>
              ) : (
                <Box sx={{ display: "grid", gap: 2 }}>
                  {state.specs.map((spec, index) => (
                    <Box
                      key={spec.id}
                      sx={{
                        display: "grid",
                        gridTemplateColumns: { xs: "1fr", sm: "1.2fr 1fr 0.7fr auto" },
                        gap: 1.5,
                        alignItems: "start",
                        p: 1.5,
                        border: 1,
                        borderColor: "toolshop.border",
                        borderRadius: "3px",
                        bgcolor: "toolshop.rail",
                      }}
                    >
                      <TextField
                        label="Especificação"
                        value={spec.spec_name}
                        onChange={(event) => updateSpec(spec.id, { spec_name: event.target.value })}
                        error={Boolean(specErrors[spec.id]?.spec_name)}
                        helperText={specErrors[spec.id]?.spec_name}
                        slotProps={{ htmlInput: { list: "wizard-spec-names" } }}
                      />
                      <TextField
                        label="Valor"
                        value={spec.spec_value}
                        onChange={(event) => updateSpec(spec.id, { spec_value: event.target.value })}
                        error={Boolean(specErrors[spec.id]?.spec_value)}
                        helperText={specErrors[spec.id]?.spec_value}
                      />
                      <TextField
                        label="Unidade"
                        value={spec.spec_unit}
                        onChange={(event) => updateSpec(spec.id, { spec_unit: event.target.value })}
                        error={Boolean(specErrors[spec.id]?.spec_unit)}
                        helperText={specErrors[spec.id]?.spec_unit}
                      />
                      <Button
                        variant="text"
                        color="error"
                        size="small"
                        aria-label={`Remover especificação ${index + 1}`}
                        onClick={() => removeSpec(spec.id)}
                        sx={{ mt: 0.5, minWidth: 0 }}
                      >
                        <DeleteOutlineIcon sx={{ fontSize: 18 }} />
                      </Button>
                    </Box>
                  ))}
                </Box>
              )}
              <datalist id="wizard-spec-names">
                {specNames.map((entry) => (
                  <option key={entry.name} value={entry.name} />
                ))}
              </datalist>
            </Box>
          ) : null}

          {state.step === 4 ? (
            <Box>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 2,
                }}
              >
                {[
                  { label: "Nome", value: values.name || "—" },
                  { label: "Preço", value: values.price ? formatCurrency(Number(values.price)) : "—" },
                  { label: "Marca", value: brandName ?? "—" },
                  { label: "Categoria", value: categoryName ?? "—" },
                  { label: "Oferta", value: values.is_rental ? "Aluguer" : "Compra" },
                  {
                    label: "Especificações",
                    value: `${state.specs.length} ${state.specs.length === 1 ? "atributo" : "atributos"}`,
                  },
                ].map((row) => (
                  <Box key={row.label} sx={{ p: 1.5, border: 1, borderColor: "toolshop.border", borderRadius: "3px" }}>
                    <Typography variant="overline" color="text.secondary" sx={{ display: "block", fontSize: "0.5625rem" }}>
                      {row.label}
                    </Typography>
                    <Typography sx={{ fontSize: "0.8125rem", fontWeight: 500, mt: 0.5 }}>
                      {row.value}
                    </Typography>
                  </Box>
                ))}
              </Box>
              {values.description ? (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="overline" color="text.secondary" sx={{ display: "block", fontSize: "0.5625rem" }}>
                    Descrição
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {values.description}
                  </Typography>
                </Box>
              ) : null}
            </Box>
          ) : null}

          <Divider sx={{ my: 3 }} />

          <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
            <Button
              variant="outlined"
              onClick={back}
              disabled={state.step === 0 || submitting}
              startIcon={<ArrowBackIcon sx={{ fontSize: 16 }} />}
            >
              Voltar
            </Button>
            {state.step < WIZARD_STEPS.length - 1 ? (
              <AppButton
                variant="contained"
                onClick={() => void next()}
                endIcon={<ArrowForwardIcon sx={{ fontSize: 16 }} />}
              >
                Continuar
              </AppButton>
            ) : (
              <AppButton variant="contained" loading={submitting} onClick={() => void publish()}>
                Publicar produto
              </AppButton>
            )}
          </Box>
        </Paper>

        <Paper
          variant="outlined"
          sx={{
            borderColor: "toolshop.border",
            overflow: "hidden",
            borderRadius: "4px",
            position: { lg: "sticky" },
            top: { lg: 88 },
          }}
        >
          <Box
            sx={{
              position: "relative",
              aspectRatio: "4 / 3",
              bgcolor: "toolshop.subtle",
              borderBottom: 1,
              borderColor: "toolshop.border",
            }}
          >
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt="Pré-visualização do produto"
                fill
                sizes="(max-width: 1200px) 100vw, 360px"
                style={{ objectFit: "contain", padding: 24 }}
              />
            ) : (
              <Box sx={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
                <Typography variant="caption" color="text.secondary">
                  Sem imagem selecionada
                </Typography>
              </Box>
            )}
            <Box sx={{ position: "absolute", top: 10, left: 10, display: "flex", gap: 0.75 }}>
              {values.is_rental ? <AppStatusBadge label="Aluguer" tone="info" dot={false} /> : null}
              {values.is_location_offer ? (
                <AppStatusBadge label="Ao domicílio" tone="neutral" dot={false} />
              ) : null}
            </Box>
          </Box>
          <Box sx={{ p: 2.5 }}>
            <Typography variant="overline" color="text.secondary" sx={{ display: "block", fontSize: "0.5625rem" }}>
              Pré-visualização
            </Typography>
            <Typography sx={{ fontSize: "1rem", fontWeight: 600, mt: 0.75, lineHeight: 1.35 }}>
              {values.name || "Nome do produto"}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
              {[brandName, categoryName].filter(Boolean).join(" · ") || "Marca e categoria"}
            </Typography>
            <Typography
              sx={{
                fontFamily: "var(--font-display), Georgia, serif",
                fontSize: "1.5rem",
                fontWeight: 500,
                mt: 1.5,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {values.price ? formatCurrency(Number(values.price)) : "—"}
            </Typography>
            <Divider sx={{ my: 2 }} />
            <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
              Passo {state.step + 1} de {WIZARD_STEPS.length}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.25 }}>
              {state.specs.length} especificações
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}
