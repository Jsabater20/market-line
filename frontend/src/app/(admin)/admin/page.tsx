'use client';

import { useQuery } from '@tanstack/react-query';
import { adminApi } from '@/lib/api/admin';
import { formatPrice, formatDate } from '@/lib/utils';
import { Loader2, Users, ShoppingBag, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import type { OrderStatus } from '@/lib/api';
import { SalesChart } from '@/components/admin/SalesChart';
import { TopProductsChart } from '@/components/admin/TopProductsChart';

const STATUS_COLORS: Record<OrderStatus, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  PAID: 'bg-blue-100 text-blue-700',
  PROCESSING: 'bg-purple-100 text-purple-700',
  SHIPPED: 'bg-indigo-100 text-indigo-700',
  DELIVERED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
  REFUNDED: 'bg-gray-100 text-gray-600',
};

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Pendiente',
  PAID: 'Pagado',
  PROCESSING: 'En proceso',
  SHIPPED: 'Enviado',
  DELIVERED: 'Entregado',
  CANCELLED: 'Cancelado',
  REFUNDED: 'Reembolsado',
};

export default function AdminDashboardPage() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: adminApi.getDashboard,
    refetchInterval: 60_000,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!stats) return null;

  const growthPositive = stats.revenueGrowth >= 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Resumen general del negocio</p>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Usuarios */}
        <div className="rounded-xl border bg-background p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Usuarios totales</p>
            <Users className="h-4 w-4 text-muted-foreground" />
          </div>
          <p className="mt-2 text-3xl font-bold">{stats.totalUsers.toLocaleString()}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            +{stats.newUsersThisMonth} este mes
          </p>
        </div>

        {/* Órdenes */}
        <div className="rounded-xl border bg-background p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Órdenes totales</p>
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
          </div>
          <p className="mt-2 text-3xl font-bold">{stats.totalOrders.toLocaleString()}</p>
          <p className="mt-1 text-xs text-yellow-600 font-medium">
            {stats.pendingOrders} pendiente{stats.pendingOrders !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Ingresos este mes */}
        <div className="rounded-xl border bg-background p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Ingresos este mes</p>
            {growthPositive ? (
              <TrendingUp className="h-4 w-4 text-green-500" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-500" />
            )}
          </div>
          <p className="mt-2 text-3xl font-bold">{formatPrice(stats.revenueThisMonth)}</p>
          <p className={`mt-1 text-xs font-medium ${growthPositive ? 'text-green-600' : 'text-red-600'}`}>
            {growthPositive ? '+' : ''}{stats.revenueGrowth.toFixed(1)}% vs mes anterior
          </p>
        </div>

        {/* Ingresos mes anterior */}
        <div className="rounded-xl border bg-background p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Mes anterior</p>
          </div>
          <p className="mt-2 text-3xl font-bold">{formatPrice(stats.revenueLastMonth)}</p>
          <p className="mt-1 text-xs text-muted-foreground">Ingresos totales</p>
        </div>
      </div>

      {/* Charts */}
      {stats.salesByDay && stats.salesByDay.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-2">
          <SalesChart data={stats.salesByDay} />
          {stats.topProducts && stats.topProducts.length > 0 && (
            <TopProductsChart data={stats.topProducts} />
          )}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Últimas órdenes */}
        <div className="rounded-xl border bg-background">
          <div className="flex items-center justify-between border-b px-5 py-4">
            <h2 className="font-semibold">Últimas órdenes</h2>
            <Link href="/admin/orders" className="text-xs text-primary hover:underline">
              Ver todas
            </Link>
          </div>
          <div className="divide-y">
            {stats.recentOrders.map((order) => (
              <Link
                key={order.id}
                href={`/admin/orders`}
                className="flex items-center justify-between px-5 py-3 hover:bg-accent transition-colors"
              >
                <div>
                  <p className="text-sm font-medium">#{order.id.slice(-8).toUpperCase()}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(order.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${STATUS_COLORS[order.status]}`}>
                    {STATUS_LABELS[order.status]}
                  </span>
                  <span className="text-sm font-semibold">{formatPrice(order.total)}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Stock bajo */}
        <div className="rounded-xl border bg-background">
          <div className="flex items-center justify-between border-b px-5 py-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
              <h2 className="font-semibold">Stock bajo</h2>
            </div>
            <Link href="/admin/products" className="text-xs text-primary hover:underline">
              Ver productos
            </Link>
          </div>
          {stats.lowStockVariants.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-muted-foreground">
              Todo el stock está en buen nivel.
            </p>
          ) : (
            <div className="divide-y">
              {stats.lowStockVariants.map((v) => (
                <div key={v.id} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <p className="text-sm font-medium">{v.product.name}</p>
                    <p className="text-xs text-muted-foreground">
                      SKU: {v.sku}
                      {Object.keys(v.attributes).length > 0 &&
                        ` · ${Object.entries(v.attributes).map(([k, val]) => `${k}: ${val}`).join(', ')}`}
                    </p>
                  </div>
                  <span className={`text-sm font-bold ${v.stock === 0 ? 'text-destructive' : 'text-yellow-600'}`}>
                    {v.stock} u.
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
