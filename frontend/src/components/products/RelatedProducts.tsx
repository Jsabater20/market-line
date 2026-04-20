'use client';

import { useQuery } from '@tanstack/react-query';
import { productsApi } from '@/lib/api/products';
import { ProductCard } from './ProductCard';

interface Props {
  categoryId: string;
  currentSlug: string;
}

export function RelatedProducts({ categoryId, currentSlug }: Props) {
  const { data: products } = useQuery({
    queryKey: ['related-products', categoryId, currentSlug],
    queryFn: () => productsApi.getRelated(categoryId, currentSlug),
    enabled: !!categoryId,
  });

  if (!products || products.length === 0) return null;

  return (
    <section className="mt-16 border-t pt-10">
      <h2 className="mb-6 text-xl font-semibold">También te puede gustar</h2>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
