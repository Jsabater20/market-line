'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { cartApi } from '@/lib/api';
import { useAuthStore, useCartStore } from '@/store';
import { formatPrice } from '@/lib/utils';
import { Trash2, Plus, Minus, ShoppingBag, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { ShippingCalculator } from '@/components/checkout/ShippingCalculator';

export default function CartPage() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const setCart = useCartStore((s) => s.setCart);
  const clearCartStore = useCartStore((s) => s.clearCart);
  const queryClient = useQueryClient();
  const [shippingCost, setShippingCost] = useState(0);

  const { data: cart, isLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: cartApi.get,
    enabled: isAuthenticated,
  });

  const updateMutation = useMutation({
    mutationFn: ({ variantId, quantity }: { variantId: string; quantity: number }) =>
      cartApi.updateItem(variantId, quantity),
    onSuccess: (updatedCart) => {
      setCart(updatedCart);
      queryClient.setQueryData(['cart'], updatedCart);
    },
    onError: () => toast.error('No se pudo actualizar'),
  });

  const removeMutation = useMutation({
    mutationFn: (variantId: string) => cartApi.removeItem(variantId),
    onSuccess: (updatedCart) => {
      setCart(updatedCart);
      queryClient.setQueryData(['cart'], updatedCart);
      toast.success('Producto eliminado');
    },
    onError: () => toast.error('No se pudo eliminar'),
  });

  const clearMutation = useMutation({
    mutationFn: cartApi.clear,
    onSuccess: () => {
      clearCartStore();
      queryClient.setQueryData(['cart'], null);
      toast.success('Carrito vaciado');
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto max-w-7xl px-4 py-20 text-center">
        <ShoppingBag className="mx-auto mb-4 h-16 w-16 text-muted-foreground" />
        <h2 className="text-xl font-semibold">Tu carrito está vacío</h2>
        <p className="mt-2 text-muted-foreground">
          Iniciá sesión para ver tu carrito.
        </p>
        <Link
          href="/login?redirect=/cart"
          className="mt-6 inline-flex h-10 items-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Iniciar sesión
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="container mx-auto max-w-7xl px-4 py-20 text-center">
        <ShoppingBag className="mx-auto mb-4 h-16 w-16 text-muted-foreground" />
        <h2 className="text-xl font-semibold">Tu carrito está vacío</h2>
        <p className="mt-2 text-muted-foreground">
          Agregá productos para comenzar.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex h-10 items-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Ver productos
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">
          Carrito ({cart.items.length} {cart.items.length === 1 ? 'producto' : 'productos'})
        </h1>
        <button
          onClick={() => clearMutation.mutate()}
          disabled={clearMutation.isPending}
          className="text-sm text-muted-foreground hover:text-destructive transition-colors"
        >
          Vaciar carrito
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {cart.items.map((item) => {
            const image = item.variant.product.images[0];
            const isUpdating =
              updateMutation.isPending || removeMutation.isPending;

            return (
              <div
                key={item.id}
                className="flex gap-4 rounded-xl border bg-background p-4"
              >
                {/* Imagen */}
                <Link href={`/products/${item.variant.product.slug}`}>
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {image ? (
                      <Image
                        src={image.url}
                        alt={image.altText ?? item.variant.product.name}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="h-full w-full bg-muted" />
                    )}
                  </div>
                </Link>

                {/* Info */}
                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/products/${item.variant.product.slug}`}
                        className="text-sm font-medium hover:text-primary transition-colors line-clamp-2"
                      >
                        {item.variant.product.name}
                      </Link>
                      {Object.entries(item.variant.attributes).length > 0 && (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {Object.entries(item.variant.attributes)
                            .map(([k, v]) => `${k}: ${v}`)
                            .join(' · ')}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => removeMutation.mutate(item.variantId)}
                      disabled={isUpdating}
                      className="text-muted-foreground hover:text-destructive transition-colors disabled:opacity-40"
                      aria-label="Eliminar"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    {/* Cantidad */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          item.quantity > 1
                            ? updateMutation.mutate({ variantId: item.variantId, quantity: item.quantity - 1 })
                            : removeMutation.mutate(item.variantId)
                        }
                        disabled={isUpdating}
                        className="flex h-7 w-7 items-center justify-center rounded-md border hover:bg-accent transition-colors disabled:opacity-40"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-6 text-center text-sm font-medium">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          updateMutation.mutate({
                            variantId: item.variantId,
                            quantity: item.quantity + 1,
                          })
                        }
                        disabled={isUpdating || item.quantity >= item.variant.stock}
                        className="flex h-7 w-7 items-center justify-center rounded-md border hover:bg-accent transition-colors disabled:opacity-40"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    {/* Precio */}
                    <span className="font-semibold">
                      {formatPrice(Number(item.variant.price) * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Resumen */}
        <div className="h-fit rounded-xl border bg-background p-6 space-y-4 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold">Resumen</h2>

          <div className="space-y-2 text-sm">
            {cart.items.map((item) => (
              <div key={item.id} className="flex justify-between text-muted-foreground">
                <span className="line-clamp-1 max-w-[160px]">
                  {item.variant.product.name} × {item.quantity}
                </span>
                <span>{formatPrice(Number(item.variant.price) * item.quantity)}</span>
              </div>
            ))}
          </div>

          <hr className="border-border" />

          {/* Calculadora de envío */}
          <ShippingCalculator subtotal={cart.total} onShippingChange={setShippingCost} />

          <hr className="border-border" />

          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span>{formatPrice(cart.total)}</span>
            </div>
            {shippingCost > 0 && (
              <div className="flex justify-between text-muted-foreground">
                <span>Envío estimado</span>
                <span>{formatPrice(shippingCost)}</span>
              </div>
            )}
            {shippingCost === 0 && cart.total > 0 && (
              <div className="flex justify-between text-green-600 text-xs">
                <span>Envío</span>
                <span>—</span>
              </div>
            )}
          </div>

          <div className="flex justify-between font-semibold text-lg pt-1 border-t border-border">
            <span>Total estimado</span>
            <span>{formatPrice(cart.total + shippingCost)}</span>
          </div>

          <button
            onClick={() => router.push('/checkout')}
            className="w-full inline-flex h-11 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Proceder al pago
          </button>

          <Link
            href="/products"
            className="block text-center text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Seguir comprando
          </Link>
        </div>
      </div>
    </div>
  );
}
