import { Response, NextFunction } from 'express';
import prisma from '../utils/prisma';
import { sendSuccess } from '../utils/response';
import { AuthRequest } from '../types';

export const getDashboardStats = async (_req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    // Today's orders
    const todayOrders = await prisma.order.findMany({
      where: { createdAt: { gte: today, lte: todayEnd } },
      include: { orderItems: { include: { menuItem: true } } },
    });

    const todayRevenue = todayOrders
      .filter((o) => o.status !== 'CANCELLED')
      .reduce((acc, o) => acc + o.totalPrice, 0);

    const totalOrdersToday = todayOrders.length;

    // Orders by status
    const ordersByStatus = await prisma.order.groupBy({
      by: ['status'],
      _count: { _all: true },
    });

    const statusData = ordersByStatus.map((s) => ({
      name: s.status,
      value: s._count._all,
    }));

    // Top items (all time)
    const topItems = await prisma.orderItem.groupBy({
      by: ['menuItemId'],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5,
    });

    const topItemsWithNames = await Promise.all(
      topItems.map(async (item) => {
        const menuItem = await prisma.menuItem.findUnique({ where: { id: item.menuItemId } });
        return { name: menuItem?.name ?? 'Unknown', quantity: item._sum.quantity ?? 0 };
      })
    );

    // Recent orders
    const recentOrders = await prisma.order.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        table: true,
        waiter: { select: { name: true } },
        orderItems: { include: { menuItem: true } },
      },
    });

    // Table stats
    const tableStats = await prisma.table.groupBy({
      by: ['status'],
      _count: { _all: true },
    });

    sendSuccess(
      res,
      {
        todayRevenue,
        totalOrdersToday,
        ordersByStatus: statusData,
        topItems: topItemsWithNames,
        recentOrders,
        tableStats,
      },
      'Dashboard stats retrieved'
    );
  } catch (err) {
    next(err);
  }
};

export const getRevenueReport = async (_req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Last 7 days revenue
    const days: { date: string; revenue: number; orders: number }[] = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      const dateEnd = new Date(date);
      dateEnd.setHours(23, 59, 59, 999);

      const orders = await prisma.order.findMany({
        where: {
          createdAt: { gte: date, lte: dateEnd },
          status: { not: 'CANCELLED' },
        },
      });

      const revenue = orders.reduce((acc, o) => acc + o.totalPrice, 0);

      days.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        revenue: Math.round(revenue * 100) / 100,
        orders: orders.length,
      });
    }

    sendSuccess(res, days, 'Revenue report retrieved');
  } catch (err) {
    next(err);
  }
};

export const getTopItemsReport = async (_req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const topItems = await prisma.orderItem.groupBy({
      by: ['menuItemId'],
      _sum: { quantity: true },
      _count: { _all: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 10,
    });

    const topItemsWithDetails = await Promise.all(
      topItems.map(async (item) => {
        const menuItem = await prisma.menuItem.findUnique({
          where: { id: item.menuItemId },
          include: { category: true },
        });
        return {
          id: item.menuItemId,
          name: menuItem?.name ?? 'Unknown',
          category: menuItem?.category.name ?? 'Unknown',
          price: menuItem?.price ?? 0,
          totalOrdered: item._sum.quantity ?? 0,
          orderCount: item._count._all,
          revenue: (menuItem?.price ?? 0) * (item._sum.quantity ?? 0),
        };
      })
    );

    sendSuccess(res, topItemsWithDetails, 'Top items report retrieved');
  } catch (err) {
    next(err);
  }
};
