'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { categoriesApi } from '@/lib/api/categories';
import { adminApi } from '@/lib/api/admin';
import { formatPrice } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { Loader2, ArrowLeft, Trash2, AlertTriangle, EyeOff, Eye } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import ImageUploader from './ImageUploader';
import type { Product } from '@/lib/api/products';

// ─── Schema ────────────────────────────────────────────────────────────────────

const variantSchema = z.object({
  sku: z.string().min(1, 'SKU requerido'),
  price: z.coerce.number().positive('Precio inválido'),
  stock: z.coerce.number().int().min(0, 'Stock mínimo 0'),
  attributes: z.string().min(1, 'Atributos requeridos (ej: color:Rojo, talle:M)'),
});

const productBaseFields = {
  name: z.string().min(1, 'Nombre requerido').max(200),
  slug: z
    .string()
    .min(1, 'Slug requerido')
    .regex(/^[a-z0-9-]+$/, 'Solo minúsculas, números y guiones'),
  description: z.string().min(1, 'Descripción requerida'),
  categoryId: z.string().uuid('Selecciona una categoría'),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  imageUrl: z.string().url('URL de imagen inválida').min(1, 'Al menos una imagen requerida'),
};

const editProductSchema = z.object({
  ...productBaseFields,
  variants: z.array(variantSchema).default([]),
});

type ProductFormData = z.infer<typeof editProductSchema>;

// ─── Field helpers ─────────────────────────────────────────────────────────────

function parseAttributes(raw: string): Record<string, string> {
  if (!raw.trim()) return {};
  return Object.fromEntries(
    raw
      .split(',')
      .map((pair) => {
        const [k, ...v] = pair.split(':');
        return [k.trim(), v.join(':').trim()] as [string, string];
      })
      .filter(([k]) => k.length > 0)
  );
}

function serializeAttributes(attrs: Record<string, string>): string {
  return Object.entries(attrs)
    .map(([k, v]) => `${k}:${v}`)
    .join(', ');
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface ProductFormProps {
  product: Product;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ProductForm({ product }: ProductFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormData>({
    resolver: zodResolver(editProductSchema),
    defaultValues: {
      name: product?.name ?? '',
      slug: product?.slug ?? '',
      description: product?.description ?? '',
      categoryId: product?.category?.id ?? '',
      isActive: product?.isActive ?? true,
      isFeatured: product?.isFeatured ?? false,
      imageUrl: product?.images[0]?.url ?? '',
      variants:
        product?.variants.map((v) => ({
          sku: v.sku,
          price: v.price,
          stock: v.stock,
          attributes: serializeAttributes(v.attributes),
        })) ?? [{ sku: '', price: 0, stock: 0, attributes: '' }],
    },
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll(),
  });

  // Flatten category tree for <select>
  const flatCategories = (categories ?? []).flatMap((c) => [
    { id: c.id, name: c.name },
    ...(c.children ?? []).map((ch) => ({ id: ch.id, name: `  └ ${ch.name}` })),
  ]);

  const updateMutation = useMutation({
    mutationFn: (data: ProductFormData) =>
      adminApi.updateProduct(product!.id, {
        name: data.name,
        slug: data.slug,
        description: data.description,
        categoryId: data.categoryId,
        isActive: data.isActive,
        isFeatured: data.isFeatured,
      }),
    onSuccess: () => {
      toast.success('Producto actualizado');
      router.push('/admin/products');
    },
    onError: () => toast.error('Error al actualizar'),
  });

  const deleteMutation = useMutation({
    mutationFn: () => adminApi.deleteProduct(product.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success('Producto eliminado');
      router.push('/admin/products');
    },
    onError: () => toast.error('Error al eliminar el producto'),
  });

  const toggleActiveMutation = useMutation({
    mutationFn: () => adminApi.updateProduct(product.id, { isActive: !product.isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      queryClient.invalidateQueries({ queryKey: ['product-edit', product.id] });
      toast.success(product.isActive ? 'Publicaci\u00f3n pausada' : 'Publicaci\u00f3n reanudada');
    },
    onError: () => toast.error('Error al cambiar el estado'),
  });

  const onSubmit = (data: ProductFormData) => updateMutation.mutate(data);

  const isPending = updateMutation.isPending || isSubmitting;

  return (
    <div className="space-y-8 pb-16">
      {/* Back + title */}
      <div className="flex items-center gap-3">
        <Link
          href="/admin/products"
          className="rounded-lg border p-2 text-muted-foreground hover:bg-accent transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Editar producto</h1>
          {!product.isActive && (
            <span className="text-xs font-medium text-amber-600 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded px-1.5 py-0.5">
              Pausado
            </span>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 max-w-2xl">
        {/* Información básica */}
        <section className="rounded-xl border bg-background p-6 space-y-5">
          <h2 className="font-semibold">Información básica</h2>

          {/* Nombre */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Nombre</label>
            <input
              {...register('name')}
              placeholder="Zapatillas Running Pro"
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
            {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
          </div>

          {/* Slug */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Slug</label>
            <input
              {...register('slug')}
              placeholder="zapatillas-running-pro"
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm font-mono outline-none focus:ring-2 focus:ring-ring"
            />
            {errors.slug && <p className="text-xs text-red-500">{errors.slug.message}</p>}
          </div>

          {/* Descripción */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Descripción</label>
            <textarea
              {...register('description')}
              rows={4}
              placeholder="Descripción detallada del producto..."
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring resize-none"
            />
            {errors.description && <p className="text-xs text-red-500">{errors.description.message}</p>}
          </div>

          {/* Categoría */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Categoría</label>
            <select
              {...register('categoryId')}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">Seleccionar categoría...</option>
              {flatCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {errors.categoryId && <p className="text-xs text-red-500">{errors.categoryId.message}</p>}
          </div>

          {/* Imagen principal */}
          <div className="space-y-1.5">
            <ImageUploader
              value={watch('imageUrl')}
              onChange={(url) => setValue('imageUrl', url, { shouldValidate: true })}
            />
            {errors.imageUrl && <p className="text-xs text-red-500">{errors.imageUrl.message}</p>}
          </div>

          {/* Flags */}
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" {...register('isActive')} className="h-4 w-4 rounded" />
              Activo
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" {...register('isFeatured')} className="h-4 w-4 rounded" />
              Destacado
            </label>
          </div>
        </section>

        {/* Submit */}
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-60"
        >
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          Guardar cambios
        </button>
      </form>

      {/* Variantes */}
      <div className="max-w-2xl space-y-5">
          <div className="rounded-xl border bg-background p-6 space-y-4">
            <h2 className="font-semibold">Variantes / Talles</h2>

            {/* Lista variantes existentes */}
            <div className="divide-y rounded-lg border overflow-hidden">
              {product.variants.length === 0 ? (
                <p className="px-4 py-6 text-center text-sm text-muted-foreground">Sin variantes aún.</p>
              ) : (
                product.variants
                  .slice()
                  .sort((a, b) => {
                    const aAttr = Object.values(a.attributes).join(' ');
                    const bAttr = Object.values(b.attributes).join(' ');
                    return aAttr.localeCompare(bAttr, undefined, { numeric: true });
                  })
                  .map((v) => {
                    const attrLabel = Object.entries(v.attributes)
                      .map(([k, val]) => `${k}: ${val}`)
                      .join(' · ');
                    return (
                      <div key={v.id} className="flex items-center justify-between px-4 py-2.5 text-sm">
                        <div>
                          <span className="font-medium">{attrLabel || v.sku}</span>
                          <span className="ml-2 text-xs text-muted-foreground">SKU: {v.sku}</span>
                        </div>
                        <div className="flex items-center gap-4 text-right">
                          <span className="text-muted-foreground">{formatPrice(v.price)}</span>
                          <span className={`font-medium ${v.stock === 0 ? 'text-red-600' : v.stock < 5 ? 'text-yellow-600' : 'text-green-600'}`}>
                            {v.stock} u.
                          </span>
                        </div>
                      </div>
                    );
                  })
              )}
            </div>

            <p className="text-xs text-muted-foreground">
              Para modificar stock o precio, usá el botón <strong>PackagePlus</strong> en la lista de productos.
            </p>
          </div>
        </div>

      {/* Botones acción */}
      <div className="max-w-2xl pb-4 flex gap-3">
        <button
          type="button"
          onClick={() => toggleActiveMutation.mutate()}
          disabled={toggleActiveMutation.isPending}
          className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors disabled:opacity-60 ${
            product.isActive
              ? 'border-amber-300 text-amber-700 hover:bg-amber-50 dark:border-amber-700 dark:text-amber-400 dark:hover:bg-amber-900/20'
              : 'border-green-300 text-green-700 hover:bg-green-50 dark:border-green-700 dark:text-green-400 dark:hover:bg-green-900/20'
          }`}
        >
          {toggleActiveMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : product.isActive ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
          {product.isActive ? 'Pausar publicaci\u00f3n' : 'Reanudar publicaci\u00f3n'}
        </button>
        <button
          type="button"
          onClick={() => setConfirmDelete(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950/30 transition-colors"
        >
          <Trash2 className="h-4 w-4" />
          Eliminar producto
        </button>
      </div>

      {/* Modal confirmación eliminar */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-xl border bg-background shadow-xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
                <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="font-semibold">Eliminar producto</p>
                <p className="text-xs text-muted-foreground mt-0.5">Esta acción no se puede deshacer</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              El producto <strong className="text-foreground">&ldquo;{product.name}&rdquo;</strong> será desactivado
              y dejará de aparecer en la tienda.
            </p>
            <div className="flex gap-2.5 justify-end">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-lg border px-4 py-2 text-sm hover:bg-accent transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => deleteMutation.mutate()}
                disabled={deleteMutation.isPending}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60 transition-colors"
              >
                {deleteMutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

