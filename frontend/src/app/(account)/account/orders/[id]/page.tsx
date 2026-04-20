'use client';

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ordersApi } from '@/lib/api';
import { formatPrice, formatDate } from '@/lib/utils';
import { Loader2, ChevronLeft, MapPin, CreditCard } from 'lucide-react';
import Link from 'next/link';
import type { OrderStatus } from '@/lib/api';

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Pendiente de pago',
  PAID: 'Pagado',
  PROCESSING: 'En proceso',
  SHIPPED: 'Enviado',
  DELIVERED: 'Entregado',
  CANCELLED: 'Cancelado',
  REFUNDED: 'Reembolsado',
};

const STATUS_COLORS: Record<OrderStatus, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  PAID: 'bg-blue-100 text-blue-700',
  PROCESSING: 'bg-purple-100 text-purple-700',
  SHIPPED: 'bg-indigo-100 text-indigo-700',
  DELIVERED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
  REFUNDED: 'bg-gray-100 text-gray-600',
};

const STEPS: OrderStatus[] = ['PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'];

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => ordersApi.getById(id),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="py-20 text-center">
        <p className="text-muted-foreground">Orden no encontrada.</p>
        <Link href="/account/orders" className="mt-4 inline-block text-primary hover:underline">
          Volver a mis órdenes
        </Link>
      </div>
    );
  }

  const currentStep = STEPS.indexOf(order.status);

  return (
    <div>
      <Link
        href="/account/orders"
        className="mb-6 flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ChevronLeft className="h-4 w-4" />
        Mis órdenes
      </Link>

      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold">
            Orden #{order.id.slice(-8).toUpperCase()}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{formatDate(order.createdAt)}</p>
        </div>
        <span
          className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
            STATUS_COLORS[order.status]
          }`}
        >
          {STATUS_LABELS[order.status]}
        </span>
      </div>

      {/* Progreso de estado */}
      {!['CANCELLED', 'REFUNDED'].includes(order.status) && (
        <div className="mb-8 rounded-xl border bg-background p-5">
          <div className="flex items-center justify-between">
            {STEPS.map((step, idx) => {
              const done = idx <= currentStep;
              const active = idx === currentStep;
              return (
                <div key={step} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                      done
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    } ${active ? 'ring-2 ring-primary ring-offset-2' : ''}`}
                  >
                    {idx + 1}
                  </div>
                  <span
                    className={`text-center text-[10px] ${
                      done ? 'text-foreground font-medium' : 'text-muted-foreground'
                    }`}
                  >
                    {STATUS_LABELS[step]}
                  </span>
                  {idx < STEPS.length - 1 && (
                    <div
                      className={`absolute hidden sm:block h-0.5 w-full ${
                        idx < currentStep ? 'bg-primary' : 'bg-muted'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {/* Productos */}
        <div className="rounded-xl border bg-background p-5">
          <h2 className="mb-4 text-sm font-semibold">Productos</h2>
          <div className="space-y-3">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between gap-4 text-sm">
                <div className="flex-1">
                  <p className="font-medium line-clamp-1">{item.productSnapshot.name}</p>
                  {Object.entries(item.productSnapshot.attributes).length > 0 && (
                    <p className="text-xs text-muted-foreground">
                      {Object.entries(item.productSnapshot.attributes)
                        .map(([k, v]) => `${k}: ${v}`)
                        .join(' · ')}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">× {item.quantity}</p>
                </div>
                <span className="font-medium shrink-0">{formatPrice(item.totalPrice)}</span>
              </div>
            ))}
          </div>

          <hr className="my-4 border-border" />
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Descuento{order.coupon ? ` (${order.coupon.code})` : ''}</span>
                <span>-{formatPrice(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between font-semibold text-base">
              <span>Total</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>
        </div>

        {/* Info entrega y pago */}
        <div className="space-y-4">
          <div className="rounded-xl border bg-background p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              Dirección de entrega
            </div>
            <p className="text-sm text-muted-foreground">
              {order.address.street}
            </p>
            <p className="text-sm text-muted-foreground">
              {order.address.city}, {order.address.state}
            </p>
            <p className="text-sm text-muted-foreground">
              {order.address.country} {order.address.zipCode}
            </p>
          </div>

          {order.payment && (
            <div className="rounded-xl border bg-background p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <CreditCard className="h-4 w-4 text-muted-foreground" />
                Pago
              </div>
              <p className="text-sm text-muted-foreground capitalize">
                Proveedor: {order.payment.provider.toLowerCase()}
              </p>
              <p className="text-sm text-muted-foreground">
                Estado:{' '}
                <span className="font-medium text-foreground">
                  {order.payment.status}
                </span>
              </p>
            </div>
          )}

          {order.notes && (
            <div className="rounded-xl border bg-background p-5">
              <p className="mb-1 text-sm font-semibold">Notas</p>
              <p className="text-sm text-muted-foreground">{order.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
