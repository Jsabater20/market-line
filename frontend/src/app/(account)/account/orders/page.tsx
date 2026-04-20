'use client';

import { useQuery } from '@tanstack/react-query';
import { ordersApi } from '@/lib/api';
import { formatPrice, formatDate } from '@/lib/utils';
import { Loader2, PackageSearch } from 'lucide-react';
import Link from 'next/link';
import type { OrderStatus } from '@/lib/api';

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Pendiente',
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

export default function OrdersPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: () => ordersApi.getAll({ limit: 20 }),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!data || data.data.length === 0) {
    return (
      <div className="py-20 text-center">
        <PackageSearch className="mx-auto mb-4 h-14 w-14 text-muted-foreground" />
        <h2 className="text-lg font-semibold">Todavía no tenés pedidos</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Cuando realices una compra aparecerá acá.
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
    <div>
      <h1 className="mb-6 text-xl font-bold">Mis órdenes</h1>
      <div className="space-y-3">
        {data.data.map((order) => (
          <Link
            key={order.id}
            href={`/account/orders/${order.id}`}
            className="flex items-center justify-between rounded-xl border bg-background p-4 hover:shadow-sm transition-shadow"
          >
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground font-mono">
                #{order.id.slice(-8).toUpperCase()}
              </span>
              <span className="text-sm font-medium">
                {order.items.length} producto{order.items.length !== 1 ? 's' : ''}
              </span>
              <span className="text-xs text-muted-foreground">{formatDate(order.createdAt)}</span>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className="font-semibold">{formatPrice(order.total)}</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  STATUS_COLORS[order.status]
                }`}
              >
                {STATUS_LABELS[order.status]}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
