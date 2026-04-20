'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { categoriesApi } from '@/lib/api/categories';
import { adminApi } from '@/lib/api/admin';
import { slugify } from '@/lib/utils';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { toast } from 'sonner';
import { Loader2, Plus, Pencil, Trash2, X, ChevronRight } from 'lucide-react';
import type { Category } from '@/lib/api/categories';

// ─── Schema ────────────────────────────────────────────────────────────────────

const categorySchema = z.object({
  name: z.string().min(1, 'Nombre requerido').max(100),
  slug: z
    .string()
    .min(1, 'Slug requerido')
    .regex(/^[a-z0-9-]+$/, 'Solo minúsculas, números y guiones'),
  description: z.string().max(500).optional(),
  imageUrl: z.string().url('URL inválida').optional().or(z.literal('')),
  parentId: z.string().uuid().optional().or(z.literal('')),
});

type CategoryFormData = z.infer<typeof categorySchema>;

// ─── Modal de formulario ───────────────────────────────────────────────────────

function CategoryModal({
  initial,
  categories,
  onClose,
}: {
  initial?: Category | null;
  categories: Category[];
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const isEdit = !!initial;

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: initial?.name ?? '',
      slug: initial?.slug ?? '',
      description: initial?.description ?? '',
      imageUrl: initial?.imageUrl ?? '',
      parentId: initial?.parentId ?? '',
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: CategoryFormData) =>
      adminApi.createCategory({
        name: data.name,
        slug: data.slug,
        description: data.description || undefined,
        imageUrl: data.imageUrl || undefined,
        parentId: data.parentId || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Categoría creada');
      onClose();
    },
    onError: () => toast.error('Error al crear'),
  });

  const updateMutation = useMutation({
    mutationFn: (data: CategoryFormData) =>
      adminApi.updateCategory(initial!.id, {
        name: data.name,
        slug: data.slug,
        description: data.description || undefined,
        imageUrl: data.imageUrl || undefined,
        parentId: data.parentId || null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Categoría actualizada');
      onClose();
    },
    onError: () => toast.error('Error al actualizar'),
  });

  const onSubmit = (data: CategoryFormData) => {
    if (isEdit) updateMutation.mutate(data);
    else createMutation.mutate(data);
  };

  const isPending = createMutation.isPending || updateMutation.isPending || isSubmitting;

  // Parent options: top-level only (can't set a child as parent)
  const parentOptions = categories.filter((c) => !c.parentId && c.id !== initial?.id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl border bg-background p-6 shadow-xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold">
            {isEdit ? 'Editar categoría' : 'Nueva categoría'}
          </h2>
          <button onClick={onClose} className="rounded-md p-1 hover:bg-accent transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Nombre */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Nombre</label>
            <input
              {...register('name', {
                onChange: (e) => {
                  if (!isEdit) setValue('slug', slugify(e.target.value));
                },
              })}
              placeholder="Ropa deportiva"
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
            {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
          </div>

          {/* Slug */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Slug</label>
            <input
              {...register('slug')}
              placeholder="ropa-deportiva"
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm font-mono outline-none focus:ring-2 focus:ring-ring"
            />
            {errors.slug && <p className="text-xs text-red-500">{errors.slug.message}</p>}
          </div>

          {/* Descripción */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium">
              Descripción{' '}
              <span className="text-muted-foreground font-normal">(opcional)</span>
            </label>
            <textarea
              {...register('description')}
              rows={2}
              placeholder="Descripción breve..."
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring resize-none"
            />
          </div>

          {/* Imagen */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium">
              URL imagen{' '}
              <span className="text-muted-foreground font-normal">(opcional)</span>
            </label>
            <input
              {...register('imageUrl')}
              type="url"
              placeholder="https://..."
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
            {errors.imageUrl && <p className="text-xs text-red-500">{errors.imageUrl.message}</p>}
          </div>

          {/* Categoría padre */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium">
              Categoría padre{' '}
              <span className="text-muted-foreground font-normal">(opcional)</span>
            </label>
            <select
              {...register('parentId')}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">Sin padre (categoría raíz)</option>
              {parentOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border px-4 py-2 text-sm hover:bg-accent transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-60"
            >
              {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {isEdit ? 'Guardar' : 'Crear'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Fila de categoría ─────────────────────────────────────────────────────────

function CategoryRow({
  category,
  allCategories,
  depth,
  onEdit,
  onDelete,
}: {
  category: Category;
  allCategories: Category[];
  depth: number;
  onEdit: (c: Category) => void;
  onDelete: (id: string, name: string) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = category.children && category.children.length > 0;

  return (
    <>
      <tr className="hover:bg-muted/30 transition-colors border-b last:border-0">
        <td className="px-4 py-3">
          <div className="flex items-center gap-2" style={{ paddingLeft: `${depth * 20}px` }}>
            {hasChildren ? (
              <button
                onClick={() => setExpanded((v) => !v)}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <ChevronRight
                  className={`h-4 w-4 transition-transform ${expanded ? 'rotate-90' : ''}`}
                />
              </button>
            ) : (
              <span className="w-4" />
            )}
            <span className="font-medium">{category.name}</span>
          </div>
        </td>
        <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{category.slug}</td>
        <td className="px-4 py-3 text-sm text-muted-foreground">
          {category.description ?? '—'}
        </td>
        <td className="px-4 py-3">
          <span className="text-xs text-muted-foreground">
            {category.children?.length ?? 0} subcategorías
          </span>
        </td>
        <td className="px-4 py-3">
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={() => onEdit(category)}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
              title="Editar"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              onClick={() => onDelete(category.id, category.name)}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-red-50 hover:text-red-600 transition-colors"
              title="Eliminar"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </td>
      </tr>

      {/* Hijos */}
      {hasChildren && expanded &&
        category.children.map((child) => (
          <CategoryRow
            key={child.id}
            category={child as Category}
            allCategories={allCategories}
            depth={depth + 1}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
    </>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{ id: string; name: string } | null>(null);

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setConfirmDelete(null);
      toast.success('Categoría eliminada');
    },
    onError: () => toast.error('Error al eliminar'),
  });

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (c: Category) => {
    setEditing(c);
    setModalOpen(true);
  };

  const openDelete = (id: string, name: string) => setConfirmDelete({ id, name });

  // Top-level categories (with children nested)
  const roots = categories.filter((c) => !c.parentId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Categorías</h1>
          <p className="text-sm text-muted-foreground">{categories.length} categorías</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Nueva categoría
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-7 w-7 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="rounded-xl border bg-background overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left">
                <th className="px-4 py-3 font-medium">Nombre</th>
                <th className="px-4 py-3 font-medium">Slug</th>
                <th className="px-4 py-3 font-medium">Descripción</th>
                <th className="px-4 py-3 font-medium">Subcategorías</th>
                <th className="px-4 py-3 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {roots.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">
                    No hay categorías todavía.
                  </td>
                </tr>
              ) : (
                roots.map((c) => (
                  <CategoryRow
                    key={c.id}
                    category={c}
                    allCategories={categories}
                    depth={0}
                    onEdit={openEdit}
                    onDelete={openDelete}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal crear / editar */}
      {modalOpen && (
        <CategoryModal
          initial={editing}
          categories={categories}
          onClose={() => setModalOpen(false)}
        />
      )}

      {/* Modal confirmar eliminar */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-sm rounded-xl border bg-background p-6 shadow-xl">
            <h2 className="text-lg font-semibold">¿Eliminar categoría?</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Se eliminará <strong>{confirmDelete.name}</strong> y todas sus subcategorías.
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="rounded-lg border px-4 py-2 text-sm hover:bg-accent transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => deleteMutation.mutate(confirmDelete.id)}
                disabled={deleteMutation.isPending}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors disabled:opacity-60"
              >
                {deleteMutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
