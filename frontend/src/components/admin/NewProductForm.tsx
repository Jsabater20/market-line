'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation } from '@tanstack/react-query';
import { categoriesApi } from '@/lib/api/categories';
import { adminApi } from '@/lib/api/admin';
import { slugify } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { Loader2, Plus, Trash2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import ImageUploader from './ImageUploader';

// ─── Schema ────────────────────────────────────────────────────────────────────

const variantSchema = z.object({
  sku: z.string().min(1, 'SKU requerido'),
  price: z.coerce.number().positive('Precio inválido'),
  stock: z.coerce.number().int().min(0, 'Stock mínimo 0'),
  attributes: z.string().min(1, 'Atributos requeridos (ej: color:Rojo, talle:M)'),
});

const newProductSchema = z.object({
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
  variants: z.array(variantSchema).min(1, 'Al menos una variante requerida'),
});

type NewProductData = z.infer<typeof newProductSchema>;

// ─── Helpers ──────────────────────────────────────────────────────────────────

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

// ─── Component ────────────────────────────────────────────────────────────────

export default function NewProductForm() {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
    control,
  } = useForm<NewProductData>({
    resolver: zodResolver(newProductSchema),
    defaultValues: {
      name: '',
      slug: '',
      description: '',
      categoryId: '',
      isActive: true,
      isFeatured: false,
      imageUrl: '',
      variants: [{ sku: '', price: 0, stock: 0, attributes: '' }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'variants' });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll(),
  });

  const flatCategories = (categories ?? []).flatMap((c) => [
    { id: c.id, name: c.name },
    ...(c.children ?? []).map((ch) => ({ id: ch.id, name: `  └ ${ch.name}` })),
  ]);

  const createMutation = useMutation({
    mutationFn: (data: NewProductData) =>
      adminApi.createProduct({
        name: data.name,
        slug: data.slug,
        description: data.description,
        categoryId: data.categoryId,
        isActive: data.isActive,
        isFeatured: data.isFeatured,
        images: [{ url: data.imageUrl, altText: data.name, position: 0 }],
        variants: data.variants.map((v) => ({
          sku: v.sku,
          price: v.price,
          stock: v.stock,
          attributes: parseAttributes(v.attributes),
        })),
      }),
    onSuccess: () => {
      toast.success('Producto creado');
      router.push('/admin/products');
    },
    onError: () => toast.error('Error al crear el producto'),
  });

  const onSubmit = (data: NewProductData) => createMutation.mutate(data);
  const isPending = createMutation.isPending || isSubmitting;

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
        <h1 className="text-2xl font-bold">Nuevo producto</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 max-w-2xl">
        {/* Información básica */}
        <section className="rounded-xl border bg-background p-6 space-y-5">
          <h2 className="font-semibold">Información básica</h2>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Nombre</label>
            <input
              {...register('name', {
                onChange: (e) => setValue('slug', slugify(e.target.value)),
              })}
              placeholder="Zapatillas Running Pro"
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
            {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Slug</label>
            <input
              {...register('slug')}
              placeholder="zapatillas-running-pro"
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm font-mono outline-none focus:ring-2 focus:ring-ring"
            />
            {errors.slug && <p className="text-xs text-red-500">{errors.slug.message}</p>}
          </div>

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

          <div className="space-y-1.5">
            <ImageUploader
              value={watch('imageUrl')}
              onChange={(url) => setValue('imageUrl', url, { shouldValidate: true })}
            />
            {errors.imageUrl && <p className="text-xs text-red-500">{errors.imageUrl.message}</p>}
          </div>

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

        {/* Variantes */}
        <section className="rounded-xl border bg-background p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Variantes / Talles</h2>
            <button
              type="button"
              onClick={() => append({ sku: '', price: 0, stock: 0, attributes: '' })}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-accent transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              Agregar variante
            </button>
          </div>

          <p className="text-xs text-muted-foreground">
            Atributos en formato <code className="bg-muted px-1 rounded">clave:valor</code>, separados por coma.{' '}
            Ej: <code className="bg-muted px-1 rounded">color:Rojo, talle:M</code>
          </p>

          {fields.map((field, index) => (
            <div key={field.id} className="rounded-lg border p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Variante {index + 1}</span>
                {fields.length > 1 && (
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="text-muted-foreground hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium">SKU</label>
                  <input
                    {...register(`variants.${index}.sku`)}
                    placeholder="SKU-001"
                    className="w-full rounded-md border px-2.5 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring"
                  />
                  {errors.variants?.[index]?.sku && (
                    <p className="text-xs text-red-500">{errors.variants[index].sku.message}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium">Precio</label>
                  <input
                    {...register(`variants.${index}.price`)}
                    type="number"
                    step="0.01"
                    placeholder="9999"
                    className="w-full rounded-md border px-2.5 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring"
                  />
                  {errors.variants?.[index]?.price && (
                    <p className="text-xs text-red-500">{errors.variants[index].price.message}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium">Stock</label>
                  <input
                    {...register(`variants.${index}.stock`)}
                    type="number"
                    placeholder="10"
                    className="w-full rounded-md border px-2.5 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring"
                  />
                  {errors.variants?.[index]?.stock && (
                    <p className="text-xs text-red-500">{errors.variants[index].stock.message}</p>
                  )}
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Atributos</label>
                <input
                  {...register(`variants.${index}.attributes`)}
                  placeholder="color:Rojo, talle:M"
                  className="w-full rounded-md border px-2.5 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
                {errors.variants?.[index]?.attributes && (
                  <p className="text-xs text-red-500">{errors.variants[index].attributes.message}</p>
                )}
              </div>
            </div>
          ))}

          {errors.variants && !Array.isArray(errors.variants) && (
            <p className="text-xs text-red-500">{errors.variants.message}</p>
          )}
        </section>

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-60"
        >
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          Crear producto
        </button>
      </form>
    </div>
  );
}
