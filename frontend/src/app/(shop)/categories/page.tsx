'use client';

import { useQuery } from '@tanstack/react-query';
import { categoriesApi } from '@/lib/api/categories';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import Image from 'next/image';

export default function CategoriesPage() {
  const router = useRouter();

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll(),
  });

  const roots = categories.filter((c) => !c.parentId);

  return (
    <div className="container mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold mb-2">Categorías</h1>
      <p className="text-muted-foreground mb-8">Explorá toda nuestra oferta por categoría.</p>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-7 w-7 animate-spin text-muted-foreground" />
        </div>
      ) : roots.length === 0 ? (
        <p className="text-center py-20 text-muted-foreground">No hay categorías disponibles.</p>
      ) : (
        <div className="space-y-10">
          {roots.map((cat) => (
            <div key={cat.id}>
              {/* Categoría raíz */}
              <button
                onClick={() => router.push(`/products?categoryId=${cat.id}`)}
                className="group flex items-center gap-4 w-full text-left mb-4 hover:text-primary transition-colors"
              >
                {cat.imageUrl && (
                  <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-xl border bg-muted">
                    <Image src={cat.imageUrl} alt={cat.name} fill className="object-cover" />
                  </div>
                )}
                <div>
                  <h2 className="text-xl font-semibold group-hover:text-primary transition-colors">
                    {cat.name}
                  </h2>
                  {cat.description && (
                    <p className="text-sm text-muted-foreground">{cat.description}</p>
                  )}
                </div>
              </button>

              {/* Subcategorías */}
              {cat.children && cat.children.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pl-2 border-l-2 border-muted ml-7">
                  {cat.children.map((child) => (
                    <button
                      key={child.id}
                      onClick={() => router.push(`/products?categoryId=${child.id}`)}
                      className="rounded-xl border bg-background px-4 py-3 text-left hover:border-primary hover:bg-primary/5 transition-colors"
                    >
                      <p className="font-medium text-sm">{child.name}</p>
                      {child.description && (
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                          {child.description}
                        </p>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
