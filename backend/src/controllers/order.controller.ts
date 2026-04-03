import { Response, NextFunction } from 'express';
import prisma from '../utils/prisma';
import { sendSuccess, sendError } from '../utils/response';
import { createOrderSchema, updateOrderStatusSchema, updateOrderItemStatusSchema } from '../validations/resource.schema';
import { AuthRequest } from '../types';

export const getAllOrders = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status, tableId, date } = req.query;
    const where: Record<string, unknown> = {};

    if (status) where.status = status as string;
    if (tableId) where.tableId = tableId as string;
    if (date) {
      const start = new Date(date as string);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date as string);
      end.setHours(23, 59, 59, 999);
      where.createdAt = { gte: start, lte: end };
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        table: true,
        waiter: { select: { id: true, name: true, email: true } },
        orderItems: {
          include: { menuItem: { include: { category: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    sendSuccess(res, orders, 'Orders retrieved');
  } catch (err) {
    next(err);
  }
};

export const getOrderById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        table: true,
        waiter: { select: { id: true, name: true, email: true } },
        orderItems: { include: { menuItem: { include: { category: true } } } },
      },
    });

    if (!order) {
      sendError(res, 'Order not found', 404);
      return;
    }

    sendSuccess(res, order, 'Order retrieved');
  } catch (err) {
    next(err);
  }
};

export const createOrder = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      sendError(res, 'Unauthorized', 401);
      return;
    }

    const { tableId, items, notes } = createOrderSchema.parse(req.body);

    // Verify table exists and is available
    const table = await prisma.table.findUnique({ where: { id: tableId } });
    if (!table) {
      sendError(res, 'Table not found', 404);
      return;
    }
    if (table.status === 'OCCUPIED') {
      sendError(res, 'Table is already occupied', 409);
      return;
    }

    // Fetch menu items and calculate total
    let totalPrice = 0;
    const orderItemsData: { menuItemId: string; quantity: number; price: number }[] = [];

    for (const item of items) {
      const menuItem = await prisma.menuItem.findUnique({ where: { id: item.menuItemId } });
      if (!menuItem) {
        sendError(res, `Menu item ${item.menuItemId} not found`, 404);
        return;
      }
      if (!menuItem.available) {
        sendError(res, `${menuItem.name} is currently unavailable`, 400);
        return;
      }
      const itemTotal = menuItem.price * item.quantity;
      totalPrice += itemTotal;
      orderItemsData.push({ menuItemId: item.menuItemId, quantity: item.quantity, price: menuItem.price });
    }

    // Create order & update table status in a transaction
    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          tableId,
          waiterId: req.user!.userId,
          totalPrice,
          notes,
          orderItems: { create: orderItemsData },
        },
        include: {
          table: true,
          waiter: { select: { id: true, name: true, email: true } },
          orderItems: { include: { menuItem: true } },
        },
      });

      await tx.table.update({ where: { id: tableId }, data: { status: 'OCCUPIED' } });
      return newOrder;
    });

    sendSuccess(res, order, 'Order created successfully', 201);
  } catch (err) {
    next(err);
  }
};

export const updateOrderStatus = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status } = updateOrderStatusSchema.parse(req.body);

    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: { table: true },
    });

    if (!order) {
      sendError(res, 'Order not found', 404);
      return;
    }

    const updated = await prisma.$transaction(async (tx) => {
      const updatedOrder = await tx.order.update({
        where: { id: req.params.id },
        data: { status },
        include: {
          table: true,
          waiter: { select: { id: true, name: true, email: true } },
          orderItems: { include: { menuItem: true } },
        },
      });

      // Free the table when order is completed or cancelled
      if (status === 'COMPLETED' || status === 'CANCELLED') {
        const activeOrders = await tx.order.count({
          where: {
            tableId: order.tableId,
            status: { in: ['PENDING', 'IN_PROGRESS', 'READY'] },
            id: { not: req.params.id },
          },
        });

        if (activeOrders === 0) {
          await tx.table.update({ where: { id: order.tableId }, data: { status: 'AVAILABLE' } });
        }
      }

      return updatedOrder;
    });

    sendSuccess(res, updated, 'Order status updated');
  } catch (err) {
    next(err);
  }
};

export const updateOrderItemStatus = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status } = updateOrderItemStatusSchema.parse(req.body);

    const orderItem = await prisma.orderItem.update({
      where: { id: req.params.itemId },
      data: { status },
      include: { menuItem: true },
    });

    // Check if all items in the order are ready — if so, update order status
    const allItems = await prisma.orderItem.findMany({
      where: { orderId: req.params.id },
    });

    const allReady = allItems.every((item) => item.id === orderItem.id ? status === 'READY' : item.status === 'READY');
    const anyPreparing = allItems.some((item) => item.id === orderItem.id ? status === 'PREPARING' : item.status === 'PREPARING');

    if (allReady) {
      await prisma.order.update({ where: { id: req.params.id }, data: { status: 'READY' } });
    } else if (anyPreparing) {
      await prisma.order.update({ where: { id: req.params.id }, data: { status: 'IN_PROGRESS' } });
    }

    sendSuccess(res, orderItem, 'Order item status updated');
  } catch (err) {
    next(err);
  }
};

export const getActiveOrders = async (_req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const orders = await prisma.order.findMany({
      where: { status: { in: ['PENDING', 'IN_PROGRESS'] } },
      include: {
        table: true,
        waiter: { select: { id: true, name: true } },
        orderItems: { include: { menuItem: { include: { category: true } } } },
      },
      orderBy: { createdAt: 'asc' },
    });
    sendSuccess(res, orders, 'Active orders retrieved');
  } catch (err) {
    next(err);
  }
};
