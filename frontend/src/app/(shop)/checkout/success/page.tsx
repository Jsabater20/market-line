'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Package, MapPin, CreditCard, ShoppingBag } from 'lucide-react';
import { ordersApi } from '@/lib/api/orders';
import { useCartStore } from '@/store';
import { formatPrice } from '@/lib/utils';

export default function CheckoutSuccessPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const clearCart = useCartStore((s) => s.clearCart);

  // Limpiar el carrito una sola vez al llegar aquí
  useEffect(() => {
    clearCart();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => ordersApi.getById(orderId!),
    enabled: !!orderId,
  });

  return (
    <div className="container mx-auto max-w-2xl px-4 py-12">
      {/* Encabezado */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
          <CheckCircle2 className="h-8 w-8 text-green-600" />
        </div>
        <h1 className="text-2xl font-bold">¡Pedido confirmado!</h1>
        <p className="mt-2 text-muted-foreground">
          Gracias por tu compra. Te enviaremos un email con el seguimiento.
        </p>
        {orderId && (
          <p className="mt-2 text-sm text-muted-foreground">
            Número de orden:{' '}
            <span className="font-mono font-semibold text-foreground">
              #{orderId.slice(-8).toUpperCase()}
            </span>
          </p>
        )}
      </div>

      {isLoading && (
        <div className="space-y-3 animate-pulse">
          <div className="h-32 bg-muted rounded-xl" />
          <div className="h-24 bg-muted rounded-xl" />
        </div>
      )}

      {order && (
        <div className="space-y-4">
          {/* Productos */}
          <div className="rounded-xl border bg-background overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b bg-muted/40">
              <ShoppingBag className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Productos</span>
            </div>
            <div className="divide-y">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <p className="text-sm font-medium">{item.productSnapshot.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {Object.entries(item.productSnapshot.attributes ?? {})
                        .map(([k, v]) => `${k}: ${v}`)
                        .join(' · ')}
                      {' · '}Cant: {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-medium">{formatPrice(item.totalPrice)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Totales + Dirección + Pago */}
          <div className="grid gap-4 sm:grid-cols-2">
            {/* Resumen de precio */}
            <div className="rounded-xl border bg-background p-4 space-y-2">
              <div className="flex items-center gap-2 mb-3">
                <CreditCard className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Resumen</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>Descuento</span>
                  <span>-{formatPrice(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-semibold border-t pt-2 mt-1">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
              {order.payment && (
                <p className="text-xs text-muted-foreground pt-1 capitalize">
                  Pagado con {order.payment.provider.toLowerCase()}
                </p>
              )}
            </div>

            {/* Dirección */}
            <div className="rounded-xl border bg-background p-4">
              <div className="flex items-center gap-2 mb-3">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Envío a</span>
              </div>
              <p className="text-sm">{order.address.street}</p>
              <p className="text-sm text-muted-foreground">
                {order.address.city}, {order.address.state}
              </p>
              <p className="text-sm text-muted-foreground">
                {order.address.country} — CP {order.address.zipCode}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Acciones */}
      <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        {orderId && (
          <Link
            href={`/account/orders/${orderId}`}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-foreground px-6 text-sm font-medium text-background transition hover:opacity-80"
          >
            <Package className="h-4 w-4" />
            Seguir mi pedido
          </Link>
        )}
        <Link
          href="/products"
          className="inline-flex h-10 items-center rounded-md border px-6 text-sm font-medium transition hover:bg-accent"
        >
          Seguir comprando
        </Link>
      </div>
    </div>
  );
}
