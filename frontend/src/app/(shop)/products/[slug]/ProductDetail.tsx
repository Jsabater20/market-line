'use client';

import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { productsApi, cartApi, reviewsApi } from '@/lib/api';
import Image from 'next/image';
import { useState } from 'react';
import { toast } from 'sonner';
import { ShoppingCart, Loader2, Star, ChevronLeft } from 'lucide-react';
import { formatPrice, formatDate } from '@/lib/utils';
import { RelatedProducts } from '@/components/products/RelatedProducts';
import { useAuthStore, useCartStore } from '@/store';
import Link from 'next/link';

// ─── Color map (Spanish names → hex) ──────────────────────────────────────────
const COLOR_MAP: Record<string, { hex: string; darkText?: boolean }> = {
  negro:    { hex: '#1a1a1a' },
  blanco:   { hex: '#f5f5f5', darkText: true },
  gris:     { hex: '#9ca3af' },
  rojo:     { hex: '#ef4444' },
  azul:     { hex: '#3b82f6' },
  celeste:  { hex: '#38bdf8' },
  verde:    { hex: '#22c55e' },
  amarillo: { hex: '#eab308', darkText: true },
  naranja:  { hex: '#f97316' },
  rosa:     { hex: '#ec4899' },
  violeta:  { hex: '#8b5cf6' },
  bordo:    { hex: '#881337' },
  beige:    { hex: '#d4b896', darkText: true },
  marron:   { hex: '#92400e' },
  marrón:   { hex: '#92400e' },
};

function getColorHex(name: string): string | null {
  return COLOR_MAP[name.toLowerCase()]?.hex ?? null;
}

function isColorDarkText(name: string): boolean {
  return COLOR_MAP[name.toLowerCase()]?.darkText ?? false;
}

export default function ProductDetail({ slug }: { slug: string }) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const setCart = useCartStore((s) => s.setCart);

  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [addingToCart, setAddingToCart] = useState(false);

  const { data: product, isLoading, isError } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => productsApi.getBySlug(slug),
    enabled: !!slug,
  });

  const { data: reviewsData } = useQuery({
    queryKey: ['reviews', product?.id],
    queryFn: () => reviewsApi.getByProduct(product!.id, { limit: 5 }),
    enabled: !!product?.id,
  });

  const selectedVariant = product?.variants.find((v) => v.id === selectedVariantId)
    ?? product?.variants[0];

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      router.push(`/login?redirect=/products/${slug}`);
      return;
    }
    if (!selectedVariant) return;

    setAddingToCart(true);
    try {
      const cart = await cartApi.addItem(selectedVariant.id, quantity);
      setCart(cart);
      toast.success('Producto agregado al carrito');
    } catch {
      toast.error('No se pudo agregar al carrito');
    } finally {
      setAddingToCart(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="container mx-auto max-w-7xl px-4 py-20 text-center">
        <p className="text-muted-foreground">Producto no encontrado.</p>
        <Link href="/products" className="mt-4 inline-block text-primary hover:underline">
          Volver a productos
        </Link>
      </div>
    );
  }

  const sortedImages = [...product.images].sort((a, b) => a.position - b.position);

  // Find image index that best matches a color name (by altText)
  function findImageForColor(colorName: string): number {
    const lower = colorName.toLowerCase();
    const idx = sortedImages.findIndex(
      (img) => img.altText?.toLowerCase().includes(lower)
    );
    return idx >= 0 ? idx : 0;
  }

  // Agrupar atributos (ej: color, talle) para mostrar selectors
  const attributeKeys = selectedVariant
    ? Object.keys(selectedVariant.attributes)
    : [];

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/products" className="flex items-center gap-1 hover:text-foreground transition-colors">
          <ChevronLeft className="h-4 w-4" />
          Productos
        </Link>
        {product.category && (
          <>
            <span>/</span>
            <Link
              href={`/products?category=${product.category.slug}`}
              className="hover:text-foreground transition-colors"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-foreground truncate max-w-[200px]">{product.name}</span>
      </nav>

      <div className="grid gap-8 md:grid-cols-2 lg:gap-12">
        {/* Galería */}
        <div className="space-y-3">
          <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
            {sortedImages[activeImage] ? (
              <Image
                src={sortedImages[activeImage].url}
                alt={sortedImages[activeImage].altText ?? product.name}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
                priority
              />
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                Sin imagen
              </div>
            )}
          </div>
          {sortedImages.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {sortedImages.map((img, idx) => (
                <button
                  key={img.id}
                  onClick={() => setActiveImage(idx)}
                  className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${
                    activeImage === idx ? 'border-primary' : 'border-transparent'
                  }`}
                >
                  <Image
                    src={img.url}
                    alt={img.altText ?? product.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col gap-4">
          {product.category && (
            <Link
              href={`/products?category=${product.category.slug}`}
              className="text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              {product.category.name}
            </Link>
          )}

          <h1 className="text-2xl font-bold leading-snug sm:text-3xl">{product.name}</h1>

          {/* Rating */}
          {product._count.reviews > 0 && (
            <div className="flex items-center gap-1.5">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm text-muted-foreground">
                {product._count.reviews} reseña{product._count.reviews !== 1 ? 's' : ''}
              </span>
            </div>
          )}

          {/* Precio */}
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold">
              {formatPrice(selectedVariant?.price ?? product.variants[0]?.price ?? 0)}
            </span>
          </div>

          {/* Descripción */}
          {product.description && (
            <p className="text-sm leading-relaxed text-muted-foreground">{product.description}</p>
          )}

          {/* Variantes (atributos) */}
          {product.variants.length > 1 && attributeKeys.length > 0 && (
            <div className="space-y-3">
              {attributeKeys.map((key) => {
                const rawValues = [...new Set(product.variants.map((v) => v.attributes[key]))];

                // Sort: sizes by standard clothing order or numerically
                const LETTER_SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', '3XL', '2XL'];
                const sortTalles = (a: string, b: string) => {
                  const aNum = Number(a), bNum = Number(b);
                  const aIsNum = !isNaN(aNum) && a.trim() !== '';
                  const bIsNum = !isNaN(bNum) && b.trim() !== '';
                  if (aIsNum && bIsNum) return aNum - bNum;
                  const aIdx = LETTER_SIZE_ORDER.indexOf(a.toUpperCase());
                  const bIdx = LETTER_SIZE_ORDER.indexOf(b.toUpperCase());
                  if (aIdx !== -1 && bIdx !== -1) return aIdx - bIdx;
                  if (aIdx !== -1) return -1;
                  if (bIdx !== -1) return 1;
                  return a.localeCompare(b, undefined, { numeric: true });
                };
                const values = key === 'talle'
                  ? rawValues.sort(sortTalles)
                  : rawValues.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

                const isColorKey = key === 'color';

                return (
                  <div key={key}>
                    <p className="mb-2 text-sm font-medium capitalize">{key}</p>
                    <div className="flex flex-wrap gap-2">
                      {values.map((val) => {
                        const variant = product.variants.find(
                          (v) => v.attributes[key] === val
                        );
                        const isSelected = selectedVariant?.attributes[key] === val;
                        const outOfStock = variant?.stock === 0;
                        const hex = isColorKey ? getColorHex(val) : null;

                        if (isColorKey && hex) {
                          return (
                            <button
                              key={val}
                              title={val}
                              onClick={() => {
                                if (variant) {
                                  setSelectedVariantId(variant.id);
                                  setActiveImage(findImageForColor(val));
                                }
                              }}
                              disabled={outOfStock}
                              className={`relative h-9 w-9 rounded-full border-2 transition-all disabled:opacity-40 hover:scale-110 ${
                                isSelected
                                  ? 'ring-2 ring-offset-2 ring-primary scale-110'
                                  : 'border-transparent ring-1 ring-black/10'
                              }`}
                              style={{ backgroundColor: hex }}
                            >
                              {isSelected && (
                                <span
                                  className="absolute inset-0 flex items-center justify-center text-[11px] font-bold"
                                  style={{ color: isColorDarkText(val) ? '#000' : '#fff' }}
                                >
                                  ✓
                                </span>
                              )}
                              {outOfStock && (
                                <span className="absolute inset-0 flex items-center justify-center">
                                  <span className="block h-px w-6 rotate-45 rounded bg-white/70" />
                                </span>
                              )}
                            </button>
                          );
                        }

                        return (
                          <button
                            key={val}
                            onClick={() => variant && setSelectedVariantId(variant.id)}
                            disabled={outOfStock}
                            className={`rounded-md border px-3 py-1.5 text-sm transition-colors disabled:opacity-40 ${
                              isSelected
                                ? 'border-primary bg-primary text-primary-foreground'
                                : 'hover:border-primary'
                            }`}
                          >
                            {val}
                          </button>
                        );
                      })}
                    </div>
                    {isColorKey && selectedVariant?.attributes[key] && (
                      <p className="mt-1.5 text-xs text-muted-foreground">
                        {selectedVariant.attributes[key]}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Cantidad */}
          <div>
            <p className="mb-2 text-sm font-medium">Cantidad</p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="h-9 w-9 rounded-md border text-lg leading-none hover:bg-accent transition-colors"
              >
                -
              </button>
              <span className="w-10 text-center text-sm font-medium">{quantity}</span>
              <button
                onClick={() =>
                  setQuantity((q) => Math.min(selectedVariant?.stock ?? 1, q + 1))
                }
                className="h-9 w-9 rounded-md border text-lg leading-none hover:bg-accent transition-colors"
              >
                +
              </button>
              {selectedVariant && (
                <span className="ml-2 text-xs text-muted-foreground">
                  {selectedVariant.stock} disponibles
                </span>
              )}
            </div>
          </div>

          {/* CTA */}
          <button
            onClick={handleAddToCart}
            disabled={addingToCart || !selectedVariant || selectedVariant.stock === 0}
            className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            {addingToCart ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ShoppingCart className="h-4 w-4" />
            )}
            {selectedVariant?.stock === 0 ? 'Sin stock' : 'Agregar al carrito'}
          </button>
        </div>
      </div>

      {/* Reseñas */}
      {reviewsData && reviewsData.data.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-xl font-bold">
            Reseñas ({reviewsData.pagination.total})
          </h2>
          <div className="space-y-4">
            {reviewsData.data.map((review) => (
              <div key={review.id} className="rounded-xl border p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">
                      {review.user.profile
                        ? `${review.user.profile.firstName} ${review.user.profile.lastName}`
                        : 'Usuario'}
                    </span>
                    <div className="flex">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < review.rating
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'text-muted-foreground'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(review.createdAt)}
                  </span>
                </div>
                {review.comment && (
                  <p className="mt-2 text-sm text-muted-foreground">{review.comment}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {product.category && (
        <RelatedProducts categoryId={product.category.id} currentSlug={product.slug} />
      )}
    </div>
  );
}
