'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, Star, Heart } from 'lucide-react';
import { toast } from 'sonner';
import { cn, formatPrice } from '@/lib/utils';
import { cartApi } from '@/lib/api';
import { useAuthStore, useCartStore, useWishlistStore } from '@/store';
import { useRouter } from 'next/navigation';
import type { Product } from '@/lib/api';

interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const setCart = useCartStore((s) => s.setCart);
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const isWishlisted = useWishlistStore((s) => s.has(product.id));

  const primaryImage = product.images[0];
  const defaultVariant = product.variants[0];
  const price = defaultVariant?.price ?? 0;
  const hasDiscount = false;
  const discountPercent = null;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      router.push('/login?redirect=/products');
      return;
    }
    if (!defaultVariant) return;

    try {
      const cart = await cartApi.addItem(defaultVariant.id, 1);
      setCart(cart);
      toast.success('Producto agregado al carrito');
    } catch {
      toast.error('No se pudo agregar al carrito');
    }
  };

  return (
    <Link
      href={`/products/${product.slug}`}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-xl border bg-background transition-shadow hover:shadow-md',
        className
      )}
    >
      {/* Imagen */}
      <div className="relative aspect-square overflow-hidden bg-muted">
        {primaryImage ? (
          <Image
            src={primaryImage.url}
            alt={primaryImage?.altText ?? product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground text-sm">
            Sin imagen
          </div>
        )}

        {/* Badge descuento */}
        {discountPercent && (
          <span className="absolute left-2 top-2 rounded-full bg-destructive px-2 py-0.5 text-xs font-semibold text-destructive-foreground">
            -{discountPercent}%
          </span>
        )}

        {/* Badge featured */}
        {product.isFeatured && !discountPercent && (
          <span className="absolute left-2 top-2 rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
            Destacado
          </span>
        )}

        {/* Botón wishlist */}
        <button
          onClick={(e) => { e.preventDefault(); toggleWishlist(product.id); }}
          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-background/80 shadow-sm transition hover:scale-110"
          aria-label={isWishlisted ? 'Quitar de favoritos' : 'Agregar a favoritos'}
        >
          <Heart
            className={cn('h-4 w-4 transition-colors', isWishlisted ? 'fill-red-500 text-red-500' : 'text-muted-foreground')}
          />
        </button>

        {/* Botón agregar al carrito (hover) */}
        {defaultVariant && defaultVariant.stock > 0 && (
          <button
            onClick={handleAddToCart}
            className="absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full bg-background shadow-md opacity-0 transition-opacity duration-200 group-hover:opacity-100 hover:bg-primary hover:text-primary-foreground"
            aria-label="Agregar al carrito"
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
        )}

        {/* Sin stock */}
        {defaultVariant && defaultVariant.stock === 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/70">
            <span className="text-sm font-medium text-muted-foreground">Sin stock</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        {product.category && (
          <span className="text-xs text-muted-foreground">{product.category.name}</span>
        )}
        <h3 className="text-sm font-medium leading-snug line-clamp-2 group-hover:text-primary transition-colors">
          {product.name}
        </h3>

        {/* Rating */}
        {product._count.reviews > 0 && (
          <div className="flex items-center gap-1">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            <span className="text-xs text-muted-foreground">
              {product._count.reviews} reseñas
            </span>
          </div>
        )}

        {/* Precio */}
        <div className="mt-auto flex items-center gap-2">
          <span className="font-semibold text-foreground">{formatPrice(price)}</span>
        </div>
      </div>
    </Link>
  );
}
