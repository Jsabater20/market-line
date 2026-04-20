'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { categoriesApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import { SlidersHorizontal, X } from 'lucide-react';

const PRICE_RANGES = [
  { label: 'Hasta $10.000', min: 0, max: 10000 },
  { label: '$10.000 – $50.000', min: 10000, max: 50000 },
  { label: '$50.000 – $100.000', min: 50000, max: 100000 },
  { label: 'Más de $100.000', min: 100000, max: undefined },
];

export function ProductFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentCategory = searchParams.get('categoryId') ?? '';
  const currentMin = searchParams.get('minPrice') ?? '';
  const currentMax = searchParams.get('maxPrice') ?? '';

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.getAll,
    staleTime: 5 * 60 * 1000,
  });

  const setParam = useCallback(
    (key: string, value: string | undefined) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      params.delete('page'); // reset paginación
      router.push(`/products?${params.toString()}`);
    },
    [router, searchParams]
  );

  const clearAll = () => {
    const params = new URLSearchParams();
    const search = searchParams.get('search');
    if (search) params.set('search', search);
    router.push(`/products?${params.toString()}`);
  };

  const hasFilters = currentCategory || currentMin || currentMax;

  return (
    <aside className="w-full space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-semibold">
          <SlidersHorizontal className="h-4 w-4" />
          Filtros
        </div>
        {hasFilters && (
          <button
            onClick={clearAll}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors"
          >
            <X className="h-3 w-3" />
            Limpiar
          </button>
        )}
      </div>

      {/* Categorías */}
      <div>
        <h3 className="mb-3 text-sm font-medium">Categoría</h3>
        <ul className="space-y-1">
          <li>
            <button
              onClick={() => setParam('categoryId', undefined)}
              className={cn(
                'w-full rounded-md px-3 py-1.5 text-left text-sm transition-colors hover:bg-accent',
                !currentCategory ? 'bg-accent font-medium' : 'text-muted-foreground'
              )}
            >
              Todas
            </button>
          </li>
          {categories.map((cat) => (
            <li key={cat.id}>
              <button
                onClick={() => setParam('categoryId', cat.id)}
                className={cn(
                  'w-full rounded-md px-3 py-1.5 text-left text-sm transition-colors hover:bg-accent',
                  currentCategory === cat.id
                    ? 'bg-accent font-medium'
                    : 'text-muted-foreground'
                )}
              >
                {cat.name}
              </button>
              {cat.children?.map((child) => (
                <button
                  key={child.id}
                  onClick={() => setParam('categoryId', child.id)}
                  className={cn(
                    'w-full rounded-md px-6 py-1 text-left text-sm transition-colors hover:bg-accent',
                    currentCategory === child.id
                      ? 'bg-accent font-medium'
                      : 'text-muted-foreground'
                  )}
                >
                  {child.name}
                </button>
              ))}
            </li>
          ))}
        </ul>
      </div>

      {/* Rango de precio */}
      <div>
        <h3 className="mb-3 text-sm font-medium">Precio</h3>
        <ul className="space-y-1">
          <li>
            <button
              onClick={() => {
                setParam('minPrice', undefined);
                setParam('maxPrice', undefined);
              }}
              className={cn(
                'w-full rounded-md px-3 py-1.5 text-left text-sm transition-colors hover:bg-accent',
                !currentMin && !currentMax ? 'bg-accent font-medium' : 'text-muted-foreground'
              )}
            >
              Todos los precios
            </button>
          </li>
          {PRICE_RANGES.map((range) => {
            const active =
              currentMin === String(range.min) &&
              currentMax === String(range.max ?? '');
            return (
              <li key={range.label}>
                <button
                  onClick={() => {
                    const params = new URLSearchParams(searchParams.toString());
                    params.set('minPrice', String(range.min));
                    if (range.max) params.set('maxPrice', String(range.max));
                    else params.delete('maxPrice');
                    params.delete('page');
                    router.push(`/products?${params.toString()}`);
                  }}
                  className={cn(
                    'w-full rounded-md px-3 py-1.5 text-left text-sm transition-colors hover:bg-accent',
                    active ? 'bg-accent font-medium' : 'text-muted-foreground'
                  )}
                >
                  {range.label}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}
