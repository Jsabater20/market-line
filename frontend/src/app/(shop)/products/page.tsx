'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { productsApi } from '@/lib/api';
import { ProductCard } from '@/components/products/ProductCard';
import { ProductFilters } from '@/components/products/ProductFilters';
import { ProductGridSkeleton } from '@/components/products/ProductSkeleton';
import { SlidersHorizontal, X } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const page = Number(searchParams.get('page') ?? 1);
  const params = {
    page,
    limit: 12,
    categoryId: searchParams.get('categoryId') ?? undefined,
    minPrice: searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined,
    maxPrice: searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined,
    search: searchParams.get('search') ?? undefined,
    featured: searchParams.get('featured') === 'true' ? true : undefined,
  };

  const { data, isLoading, isError } = useQuery({
    queryKey: ['products', params],
    queryFn: () => productsApi.getAll(params),
  });

  const setPage = (p: number) => {
    const sp = new URLSearchParams(searchParams.toString());
    sp.set('page', String(p));
    router.push(`/products?${sp.toString()}`);
  };

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {params.search ? `Resultados para "${params.search}"` : 'Productos'}
          </h1>
          {data && (
            <p className="mt-1 text-sm text-muted-foreground">
              {data.pagination.total} producto{data.pagination.total !== 1 ? 's' : ''}
            </p>
          )}
        </div>
        {/* Toggle filtros mobile */}
        <button
          onClick={() => setFiltersOpen(!filtersOpen)}
          className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm md:hidden"
        >
          {filtersOpen ? <X className="h-4 w-4" /> : <SlidersHorizontal className="h-4 w-4" />}
          Filtros
        </button>
      </div>

      <div className="flex gap-8">
        {/* Sidebar filtros desktop */}
        <div className="hidden md:block w-56 shrink-0">
          <ProductFilters />
        </div>

        {/* Filtros mobile (drawer) */}
        {filtersOpen && (
          <div className="fixed inset-0 z-40 md:hidden">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setFiltersOpen(false)}
            />
            <div className="absolute bottom-0 left-0 right-0 rounded-t-2xl bg-background p-6 max-h-[80vh] overflow-y-auto">
              <ProductFilters />
            </div>
          </div>
        )}

        {/* Grid productos */}
        <div className="flex-1">
          {isLoading ? (
            <ProductGridSkeleton count={12} />
          ) : isError ? (
            <div className="py-20 text-center text-muted-foreground">
              Error al cargar los productos. Intentá de nuevo.
            </div>
          ) : data?.data.length === 0 ? (
            <div className="py-20 text-center text-muted-foreground">
              No se encontraron productos.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {data?.data.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Paginación */}
              {data && data.pagination.pages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button
                    onClick={() => setPage(page - 1)}
                    disabled={page <= 1}
                    className="rounded-md border px-4 py-2 text-sm disabled:opacity-40 hover:bg-accent transition-colors"
                  >
                    Anterior
                  </button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: data.pagination.pages }, (_, i) => i + 1)
                      .filter(
                        (p) => p === 1 || p === data.pagination.pages || Math.abs(p - page) <= 2
                      )
                      .reduce<(number | '...')[]>((acc, p, idx, arr) => {
                        if (idx > 0 && (p as number) - (arr[idx - 1] as number) > 1) {
                          acc.push('...');
                        }
                        acc.push(p);
                        return acc;
                      }, [])
                      .map((p, idx) =>
                        p === '...' ? (
                          <span key={`ellipsis-${idx}`} className="px-2 text-muted-foreground">
                            …
                          </span>
                        ) : (
                          <button
                            key={p}
                            onClick={() => setPage(p as number)}
                            className={cn(
                              'h-9 w-9 rounded-md text-sm transition-colors',
                              page === p
                                ? 'bg-primary text-primary-foreground'
                                : 'border hover:bg-accent'
                            )}
                          >
                            {p}
                          </button>
                        )
                      )}
                  </div>
                  <button
                    onClick={() => setPage(page + 1)}
                    disabled={page >= data.pagination.pages}
                    className="rounded-md border px-4 py-2 text-sm disabled:opacity-40 hover:bg-accent transition-colors"
                  >
                    Siguiente
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
