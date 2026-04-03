import { Response, NextFunction } from 'express';
import prisma from '../utils/prisma';
import { sendSuccess, sendError } from '../utils/response';
import { createTableSchema, updateTableSchema, updateTableStatusSchema } from '../validations/resource.schema';
import { AuthRequest } from '../types';

export const getAllTables = async (_req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tables = await prisma.table.findMany({
      orderBy: { number: 'asc' },
      include: {
        orders: {
          where: { status: { in: ['PENDING', 'IN_PROGRESS', 'READY'] } },
          take: 1,
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    sendSuccess(res, tables, 'Tables retrieved');
  } catch (err) {
    next(err);
  }
};

export const getTableById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const table = await prisma.table.findUnique({
      where: { id: req.params.id },
      include: {
        orders: {
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: { orderItems: { include: { menuItem: true } } },
        },
      },
    });

    if (!table) {
      sendError(res, 'Table not found', 404);
      return;
    }

    sendSuccess(res, table, 'Table retrieved');
  } catch (err) {
    next(err);
  }
};

export const createTable = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = createTableSchema.parse(req.body);

    const existing = await prisma.table.findUnique({ where: { number: data.number } });
    if (existing) {
      sendError(res, `Table number ${data.number} already exists`, 409);
      return;
    }

    const table = await prisma.table.create({ data });
    sendSuccess(res, table, 'Table created', 201);
  } catch (err) {
    next(err);
  }
};

export const updateTable = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = updateTableSchema.parse(req.body);
    const table = await prisma.table.update({ where: { id: req.params.id }, data });
    sendSuccess(res, table, 'Table updated');
  } catch (err) {
    next(err);
  }
};

export const updateTableStatus = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status } = updateTableStatusSchema.parse(req.body);
    const table = await prisma.table.update({
      where: { id: req.params.id },
      data: { status },
    });
    sendSuccess(res, table, 'Table status updated');
  } catch (err) {
    next(err);
  }
};

export const deleteTable = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    await prisma.table.delete({ where: { id: req.params.id } });
    sendSuccess(res, null, 'Table deleted');
  } catch (err) {
    next(err);
  }
};
