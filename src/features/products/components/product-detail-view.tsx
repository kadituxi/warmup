"use client";

import { useMemo, useState, type FormEvent } from "react";
import NextLink from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { AppBreadcrumbs } from "@/components/ui/app-breadcrumbs";
import { AppButton } from "@/components/ui/app-button";
import { AppConfirmDialog } from "@/components/ui/app-confirm-dialog";
import { AppDialog } from "@/components/ui/app-dialog";
import { AppStatusBadge } from "@/components/ui/app-status-badge";
import { CopyableId } from "@/components/ui/copyable-id";
import { useToast } from "@/components/feedback/toast-provider";
import {
  useAddSpec,
  useDeleteProduct,
  useDeleteSpec,
  useProductSpecs,
  useReferenceData,
  useUpdateProduct,
  useUpdateSpec,
} from "@/features/products/hooks/use-products";
import { CO2_RATINGS, specDraftSchema } from "@/features/products/schemas/product.schema";
import { flattenCategories, type FlatCategory } from "@/features/products/lib/categories";
import { formatCurrency } from "@/lib/format";
import { productImageUrl } from "@/lib/product-image";
import { zodFieldErrors } from "@/lib/validation/zod";
import type { Product, ProductSpec } from "@/types/domain";

type ProductForm = {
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

function toForm(product: Product): ProductForm {
  const rating =
    product.co2_rating && (CO2_RATINGS as readonly string[]).includes(product.co2_rating)
      ? product.co2_rating
      : "";
  return {
    name: product.name,
    description: product.description ?? "",
    price: String(product.price),
    brand_id: product.brand?.id ?? "",
    category_id: product.category?.id ?? "",
    product_image_id: product.product_image?.id ?? "",
    is_location_offer: Boolean(product.is_location_offer),
    is_rental: Boolean(product.is_rental),
    co2_rating: rating,
  };
}

type SpecDialog = { mode: "add" } | { mode: "edit"; spec: ProductSpec } | null;

export function ProductDetailView({
  product,
  specs: initialSpecs,
  admin,
}: {
  product: Product;
  specs: ProductSpec[];
  admin: boolean;
}) {
  const router = useRouter();
  const { notify } = useToast();
  const reference = useReferenceData();

  const image = productImageUrl(product.product_image?.file_name);

  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState<ProductForm>(() => toForm(product));
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const openEdit = () => {
    setForm(toForm(product));
    setFormErrors({});
    setFormError(null);
    setEditOpen(true);
  };

  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  const [deleteProductOpen, setDeleteProductOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const specsQuery = useProductSpecs(product.id, initialSpecs);
  const specs = specsQuery.data ?? [];
  const addSpec = useAddSpec(product.id);
  const updateSpec = useUpdateSpec(product.id);
  const deleteSpec = useDeleteSpec(product.id);

  const [specDialog, setSpecDialog] = useState<SpecDialog>(null);
  const [specForm, setSpecForm] = useState({ spec_name: "", spec_value: "", spec_unit: "" });
  const [specErrors, setSpecErrors] = useState<Record<string, string>>({});
  const [specError, setSpecError] = useState<string | null>(null);
  const [specToDelete, setSpecToDelete] = useState<ProductSpec | null>(null);

  const brandOptions = useMemo(() => {
    const list = reference.data?.brands;
    if (list && list.length > 0) return list;
    return product.brand ? [product.brand] : [];
  }, [reference.data, product.brand]);

  const categoryOptions = useMemo<FlatCategory[]>(() => {
    const tree = reference.data?.categories;
    if (tree && tree.length > 0) return flattenCategories(tree);
    return product.category
      ? [
          {
            id: product.category.id,
            name: product.category.name,
            depth: 0,
            path: product.category.name,
            hasChildren: false,
          },
        ]
      : [];
  }, [reference.data, product.category]);

  const images = reference.data?.images ?? [];

  const openSpec = (next: SpecDialog) => {
    setSpecDialog(next);
    setSpecErrors({});
    setSpecError(null);
    if (next?.mode === "edit") {
      setSpecForm({
        spec_name: next.spec.spec_name,
        spec_value: next.spec.spec_value,
        spec_unit: next.spec.spec_unit ?? "",
      });
    } else {
      setSpecForm({ spec_name: "", spec_value: "", spec_unit: "" });
    }
  };

  const saveProduct = async (event?: FormEvent) => {
    event?.preventDefault();
    setFormError(null);

    if (!form.name.trim()) {
      setFormErrors({ name: "Indique o nome do produto." });
      return;
    }
    if (!form.price.trim() || Number(form.price) <= 0) {
      setFormErrors({ price: "Indique um preço superior a zero." });
      return;
    }
    if (!form.brand_id) {
      setFormErrors({ brand_id: "Selecione uma marca." });
      return;
    }
    if (!form.category_id) {
      setFormErrors({ category_id: "Selecione uma categoria." });
      return;
    }
    setFormErrors({});

    try {
      const patch: Parameters<typeof updateProduct.mutateAsync>[0]["patch"] = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        brand_id: form.brand_id,
        category_id: form.category_id,
        is_location_offer: form.is_location_offer,
        is_rental: form.is_rental,
        co2_rating: form.co2_rating,
      };
      if (form.product_image_id) {
        patch.product_image_id = form.product_image_id;
      }
      await updateProduct.mutateAsync({ productId: product.id, patch });
      notify("Produto atualizado.");
      setEditOpen(false);
      router.refresh();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Não foi possível guardar as alterações.");
    }
  };

  const saveSpec = async (event?: FormEvent) => {
    event?.preventDefault();
    setSpecError(null);
    const parsed = specDraftSchema.safeParse(specForm);
    if (!parsed.success) {
      setSpecErrors(zodFieldErrors(parsed.error));
      return;
    }
    setSpecErrors({});
    try {
      if (specDialog?.mode === "edit") {
        await updateSpec.mutateAsync({
          specId: specDialog.spec.id,
          patch: {
            spec_name: specForm.spec_name.trim(),
            spec_value: specForm.spec_value.trim(),
            spec_unit: specForm.spec_unit.trim() || null,
          },
        });
        notify("Especificação atualizada.");
      } else {
        await addSpec.mutateAsync({
          spec_name: specForm.spec_name.trim(),
          spec_value: specForm.spec_value.trim(),
          spec_unit: specForm.spec_unit.trim() || undefined,
        });
        notify("Especificação adicionada.");
      }
      setSpecDialog(null);
    } catch (error) {
      setSpecError(error instanceof Error ? error.message : "Não foi possível guardar a especificação.");
    }
  };

  const removeSpec = async () => {
    if (!specToDelete) return;
    try {
      await deleteSpec.mutateAsync(specToDelete.id);
      notify("Especificação removida.");
      setSpecToDelete(null);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível remover.", "error");
    }
  };

  const removeProduct = async () => {
    setDeleteError(null);
    try {
      await deleteProduct.mutateAsync(product.id);
      notify("Produto eliminado.");
      router.push("/products");
      router.refresh();
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : "Não foi possível eliminar o produto.");
    }
  };

  return (
    <Box className="toolshop-rise">
      <AppBreadcrumbs
        items={[
          { label: "Operações" },
          { label: "Produtos", href: "/products" },
          { label: product.name },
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
        <Box sx={{ minWidth: 0 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 1.5, flexWrap: "wrap" }}>
            {product.brand ? <AppStatusBadge label={product.brand.name} tone="neutral" dot={false} /> : null}
            {product.category ? (
              <AppStatusBadge label={product.category.name} tone="neutral" dot={false} />
            ) : null}
            {product.is_rental ? <AppStatusBadge label="Aluguer" tone="info" /> : null}
            {product.is_location_offer ? (
              <AppStatusBadge label="Serviço ao domicílio" tone="accent" />
            ) : null}
          </Box>
          <Typography variant="h1" component="h1" id="page-title" sx={{ maxWidth: 820 }}>
            {product.name}
          </Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          <Button
            component={NextLink}
            href={`/catalogue/${product.id}`}
            variant="outlined"
            size="small"
            startIcon={<ArrowBackIcon sx={{ fontSize: 16 }} />}
            endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}
          >
            Ver no catálogo
          </Button>
          {admin ? (
            <Button
              variant="contained"
              size="small"
              startIcon={<EditOutlinedIcon sx={{ fontSize: 16 }} />}
              onClick={openEdit}
            >
              Editar produto
            </Button>
          ) : null}
        </Box>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1fr) minmax(0, 1.05fr)" },
          gap: { xs: 3, md: 4 },
          alignItems: "start",
        }}
      >
        <Paper
          variant="outlined"
          sx={{
            borderColor: "toolshop.border",
            bgcolor: "toolshop.subtle",
            position: "relative",
            aspectRatio: "1 / 1",
            overflow: "hidden",
            borderRadius: "4px",
          }}
        >
          {image ? (
            <Image
              src={image}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1200px) 100vw, 600px"
              style={{ objectFit: "contain", padding: 40 }}
            />
          ) : (
            <Box sx={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
              <Typography variant="body2" color="text.secondary">
                Sem imagem disponível
              </Typography>
            </Box>
          )}
        </Paper>

        <Box>
          <Typography
            sx={{
              fontFamily: "var(--font-display), Georgia, serif",
              fontSize: { xs: "2rem", md: "2.5rem" },
              fontWeight: 500,
              letterSpacing: "-0.03em",
              fontVariantNumeric: "tabular-nums",
              lineHeight: 1,
            }}
          >
            {formatCurrency(product.price)}
            {product.is_rental ? (
              <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                por dia
              </Typography>
            ) : null}
          </Typography>

          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ mt: 2.5, lineHeight: 1.75, maxWidth: 600 }}
          >
            {product.description || "Este produto ainda não tem descrição publicada."}
          </Typography>

          <Divider sx={{ my: 3 }} />

          <Box component="dl" sx={{ m: 0 }}>
            {[
              { label: "Marca", value: product.brand?.name ?? "—" },
              { label: "Categoria", value: product.category?.name ?? "—" },
              { label: "Oferta", value: product.is_rental ? "Aluguer" : "Compra" },
              {
                label: "Em stock",
                value: product.in_stock === null || product.in_stock === undefined
                  ? "—"
                  : product.in_stock
                    ? "Disponível"
                    : "Esgotado",
              },
              { label: "Classificação CO₂", value: product.co2_rating || "—" },
            ].map((row, index) => (
              <Box
                key={row.label}
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 2,
                  py: 1.15,
                  borderTop: index === 0 ? 1 : 0,
                  borderBottom: 1,
                  borderColor: "divider",
                }}
              >
                <Typography component="dt" variant="body2" color="text.secondary">
                  {row.label}
                </Typography>
                <Typography component="dd" sx={{ m: 0, fontSize: "0.8125rem", fontWeight: 500 }}>
                  {row.value}
                </Typography>
              </Box>
            ))}
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 2,
                py: 1.15,
                borderBottom: 1,
                borderColor: "divider",
              }}
            >
              <Typography component="dt" variant="body2" color="text.secondary">
                ID do produto
              </Typography>
              <Box component="dd" sx={{ m: 0 }}>
                <CopyableId value={product.id} />
              </Box>
            </Box>
          </Box>

          {product.product_image?.source_name ? (
            <Typography variant="caption" color="text.disabled" sx={{ display: "block", mt: 2 }}>
              Imagem: {product.product_image.source_name}
            </Typography>
          ) : null}
        </Box>
      </Box>

      <Paper
        variant="outlined"
        sx={{ borderColor: "toolshop.border", mt: { xs: 4, md: 5 }, p: { xs: 2.5, md: 3 }, borderRadius: "4px" }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 2,
            mb: 1.5,
            flexWrap: "wrap",
          }}
        >
          <Box>
            <Typography variant="h2" component="h2" sx={{ fontSize: "1.5rem" }}>
              Especificações
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Atributos técnicos publicados no catálogo.
            </Typography>
          </Box>
          {admin ? (
            <Button
              size="small"
              variant="outlined"
              startIcon={<AddIcon sx={{ fontSize: 16 }} />}
              onClick={() => openSpec({ mode: "add" })}
            >
              Adicionar
            </Button>
          ) : null}
        </Box>

        {specs.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
            Ainda não existem especificações para este produto.
          </Typography>
        ) : (
          <Box>
            {specs.map((spec, index) => (
              <Box
                key={spec.id}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 2,
                  py: 1.15,
                  borderTop: index === 0 ? 1 : 0,
                  borderBottom: 1,
                  borderColor: "divider",
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  {spec.spec_name}
                </Typography>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Typography
                    sx={{ fontSize: "0.8125rem", fontWeight: 500, fontVariantNumeric: "tabular-nums" }}
                  >
                    {spec.spec_value}
                    {spec.spec_unit ? ` ${spec.spec_unit}` : ""}
                  </Typography>
                  {admin ? (
                    <>
                      <Tooltip title="Editar especificação">
                        <IconButton
                          size="small"
                          aria-label={`Editar ${spec.spec_name}`}
                          onClick={() => openSpec({ mode: "edit", spec })}
                        >
                          <EditOutlinedIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Remover especificação">
                        <IconButton
                          size="small"
                          aria-label={`Remover ${spec.spec_name}`}
                          onClick={() => setSpecToDelete(spec)}
                        >
                          <DeleteOutlineIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    </>
                  ) : null}
                </Box>
              </Box>
            ))}
          </Box>
        )}
      </Paper>

      {admin ? (
        <Box
          sx={{
            mt: 4,
            pt: 3,
            borderTop: 1,
            borderColor: "toolshop.border",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            flexWrap: "wrap",
          }}
        >
          <Box>
            <Typography sx={{ fontSize: "0.8125rem", fontWeight: 600 }}>Zona de risco</Typography>
            <Typography variant="caption" color="text.secondary">
              Eliminar o produto remove-o do catálogo de forma permanente.
            </Typography>
          </Box>
          <Button
            variant="outlined"
            color="error"
            size="small"
            onClick={() => setDeleteProductOpen(true)}
          >
            Eliminar produto
          </Button>
        </Box>
      ) : null}

      <AppDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Editar produto"
        description="Alterações são gravadas diretamente na API do catálogo."
        maxWidth="md"
        actions={
          <>
            <AppButton variant="outlined" onClick={() => setEditOpen(false)} disabled={updateProduct.isPending}>
              Cancelar
            </AppButton>
            <AppButton
              type="submit"
              form="product-edit-form"
              variant="contained"
              loading={updateProduct.isPending}
            >
              Guardar alterações
            </AppButton>
          </>
        }
      >
        <Box
          component="form"
          id="product-edit-form"
          noValidate
          onSubmit={saveProduct}
          sx={{ display: "grid", gap: 2 }}
        >
          {formError ? <Alert severity="error">{formError}</Alert> : null}
          <TextField
            label="Nome"
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            required
            error={Boolean(formErrors.name)}
            helperText={formErrors.name}
          />
          <TextField
            label="Descrição"
            value={form.description}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            multiline
            minRows={3}
          />
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
            <TextField
              label="Preço (€)"
              type="number"
              value={form.price}
              onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))}
              required
              error={Boolean(formErrors.price)}
              helperText={formErrors.price}
              slotProps={{ htmlInput: { min: 0, step: "0.01" } }}
            />
            <TextField
              select
              label="Classificação CO₂"
              value={form.co2_rating}
              onChange={(event) => setForm((current) => ({ ...current, co2_rating: event.target.value }))}
            >
              <MenuItem value="">Sem classificação</MenuItem>
              {CO2_RATINGS.map((rating) => (
                <MenuItem key={rating} value={rating}>
                  {rating}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Marca"
              value={form.brand_id}
              onChange={(event) => setForm((current) => ({ ...current, brand_id: event.target.value }))}
              required
              error={Boolean(formErrors.brand_id)}
              helperText={formErrors.brand_id}
            >
              {brandOptions.map((brand) => (
                <MenuItem key={brand.id} value={brand.id}>
                  {brand.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Categoria"
              value={form.category_id}
              onChange={(event) => setForm((current) => ({ ...current, category_id: event.target.value }))}
              required
              error={Boolean(formErrors.category_id)}
              helperText={formErrors.category_id}
            >
              {categoryOptions.map((category) => (
                <MenuItem key={category.id} value={category.id}>
                  {`${"\u00A0\u00A0".repeat(category.depth)}${category.name}`}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Imagem"
              value={form.product_image_id}
              onChange={(event) =>
                setForm((current) => ({ ...current, product_image_id: event.target.value }))
              }
              helperText={reference.isLoading ? "A carregar imagens…" : undefined}
            >
              <MenuItem value="">Sem imagem</MenuItem>
              {images.map((entry) => (
                <MenuItem key={entry.id} value={entry.id}>
                  {entry.title || entry.file_name}
                </MenuItem>
              ))}
            </TextField>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={form.is_rental}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, is_rental: event.target.checked }))
                    }
                  />
                }
                label="Disponível para aluguer"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={form.is_location_offer}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, is_location_offer: event.target.checked }))
                    }
                  />
                }
                label="Serviço ao domicílio"
              />
            </Box>
          </Box>
        </Box>
      </AppDialog>

      <AppDialog
        open={Boolean(specDialog)}
        onClose={() => setSpecDialog(null)}
        title={specDialog?.mode === "edit" ? "Editar especificação" : "Adicionar especificação"}
        description="Escolha um nome existente ou introduza um novo atributo técnico."
        maxWidth="xs"
        actions={
          <>
            <AppButton variant="outlined" onClick={() => setSpecDialog(null)} disabled={addSpec.isPending || updateSpec.isPending}>
              Cancelar
            </AppButton>
            <AppButton
              type="submit"
              form="spec-form"
              variant="contained"
              loading={addSpec.isPending || updateSpec.isPending}
            >
              Guardar
            </AppButton>
          </>
        }
      >
        <Box component="form" id="spec-form" noValidate onSubmit={saveSpec} sx={{ display: "grid", gap: 2 }}>
          {specError ? <Alert severity="error">{specError}</Alert> : null}
          <TextField
            label="Especificação"
            value={specForm.spec_name}
            onChange={(event) => setSpecForm((current) => ({ ...current, spec_name: event.target.value }))}
            required
            error={Boolean(specErrors.spec_name)}
            helperText={specErrors.spec_name}
            slotProps={{ htmlInput: { list: "spec-name-suggestions" } }}
          />
          <datalist id="spec-name-suggestions">
            {(reference.data?.specNames ?? []).map((entry) => (
              <option key={entry.name} value={entry.name} />
            ))}
          </datalist>
          <TextField
            label="Valor"
            value={specForm.spec_value}
            onChange={(event) => setSpecForm((current) => ({ ...current, spec_value: event.target.value }))}
            required
            error={Boolean(specErrors.spec_value)}
            helperText={specErrors.spec_value}
          />
          <TextField
            label="Unidade"
            value={specForm.spec_unit}
            onChange={(event) => setSpecForm((current) => ({ ...current, spec_unit: event.target.value }))}
            error={Boolean(specErrors.spec_unit)}
            helperText={specErrors.spec_unit ?? "Opcional. Ex.: kg, mm, V."}
          />
        </Box>
      </AppDialog>

      <AppConfirmDialog
        open={Boolean(specToDelete)}
        title="Remover especificação"
        description={`Remover “${specToDelete?.spec_name ?? ""}”? Esta ação não pode ser desfeita.`}
        confirmLabel="Remover"
        cancelLabel="Cancelar"
        destructive
        loading={deleteSpec.isPending}
        onConfirm={() => void removeSpec()}
        onClose={() => setSpecToDelete(null)}
      />

      <AppConfirmDialog
        open={deleteProductOpen}
        title="Eliminar produto"
        description={`Eliminar “${product.name}”? Esta ação não pode ser desfeita.`}
        confirmLabel="Eliminar produto"
        cancelLabel="Cancelar"
        destructive
        loading={deleteProduct.isPending}
        error={deleteError}
        onConfirm={() => void removeProduct()}
        onClose={() => {
          setDeleteProductOpen(false);
          setDeleteError(null);
        }}
      />
    </Box>
  );
}
