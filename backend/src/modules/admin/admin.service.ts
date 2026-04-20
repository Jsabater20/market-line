import { prisma } from '../../config/prisma';

export async function getDashboardStats() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(now.getDate() - 29);
  thirtyDaysAgo.setHours(0, 0, 0, 0);

  const [
    totalUsers,
    newUsersThisMonth,
    totalOrders,
    ordersThisMonth,
    revenueThisMonth,
    revenueLastMonth,
    pendingOrders,
    lowStockVariants,
    recentOrders,
    last30DaysOrders,
    topOrderItems,
  ] = await prisma.$transaction([
    prisma.user.count(),
    prisma.user.count({ where: { createdAt: { gte: startOfMonth } } }),
    prisma.order.count({ where: { status: { not: 'CANCELLED' } } }),
    prisma.order.count({ where: { createdAt: { gte: startOfMonth }, status: { not: 'CANCELLED' } } }),
    prisma.order.aggregate({
      where: { createdAt: { gte: startOfMonth }, status: { in: ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'] } },
      _sum: { total: true },
    }),
    prisma.order.aggregate({
      where: { createdAt: { gte: startOfLastMonth, lte: endOfLastMonth }, status: { in: ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'] } },
      _sum: { total: true },
    }),
    prisma.order.count({ where: { status: 'PENDING' } }),
    prisma.productVariant.findMany({
      where: { stock: { lte: 5 } },
      include: { product: { select: { name: true, slug: true } } },
      orderBy: { stock: 'asc' },
      take: 10,
    }),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { email: true, profile: { select: { firstName: true, lastName: true } } } },
        payment: { select: { status: true, provider: true } },
      },
    }),
    // Sales by day — last 30 days
    prisma.order.findMany({
      where: {
        createdAt: { gte: thirtyDaysAgo },
        status: { in: ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'] },
      },
      select: { createdAt: true, total: true },
    }),
    // Top selling products
    prisma.orderItem.groupBy({
      by: ['variantId'],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5,
    }),
  ]);

  // Build sales-by-day map for last 30 days
  const salesMap: Record<string, number> = {};
  for (let i = 0; i < 30; i++) {
    const d = new Date(thirtyDaysAgo);
    d.setDate(thirtyDaysAgo.getDate() + i);
    salesMap[d.toISOString().slice(0, 10)] = 0;
  }
  for (const order of last30DaysOrders) {
    const day = order.createdAt.toISOString().slice(0, 10);
    if (salesMap[day] !== undefined) {
      salesMap[day] += Number(order.total);
    }
  }
  const salesByDay = Object.entries(salesMap).map(([date, revenue]) => ({ date, revenue }));

  // Enrich top products with product name
  const variantIds = topOrderItems.map((i) => i.variantId);
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: variantIds } },
    include: { product: { select: { name: true } } },
  });
  const variantMap = Object.fromEntries(variants.map((v) => [v.id, v]));
  const topProducts = topOrderItems.map((item) => ({
    name: variantMap[item.variantId]?.product.name ?? 'Desconocido',
    unitsSold: item._sum.quantity ?? 0,
  }));

  const revenueThisMonthValue = Number(revenueThisMonth._sum.total ?? 0);
  const revenueLastMonthValue = Number(revenueLastMonth._sum.total ?? 0);
  const revenueGrowth =
    revenueLastMonthValue > 0
      ? ((revenueThisMonthValue - revenueLastMonthValue) / revenueLastMonthValue) * 100
      : 0;

  return {
    totalUsers,
    newUsersThisMonth,
    totalOrders,
    revenueThisMonth: revenueThisMonthValue,
    revenueLastMonth: revenueLastMonthValue,
    revenueGrowth: Math.round(revenueGrowth * 100) / 100,
    pendingOrders,
    lowStockVariants,
    recentOrders,
    salesByDay,
    topProducts,
  };
}
