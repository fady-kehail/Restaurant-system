import { Response, NextFunction } from 'express';
import prisma from '../utils/prisma';
import { sendSuccess, sendError } from '../utils/response';
import { createMenuItemSchema, updateMenuItemSchema } from '../validations/resource.schema';
import { AuthRequest } from '../types';

export const getAllMenuItems = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { categoryId, available } = req.query;
    const where: Record<string, unknown> = {};

    if (categoryId) where.categoryId = categoryId as string;
    if (available !== undefined) where.available = available === 'true';

    const items = await prisma.menuItem.findMany({
      where,
      include: { category: true },
      orderBy: { name: 'asc' },
    });

    sendSuccess(res, items, 'Menu items retrieved');
  } catch (err) {
    next(err);
  }
};

export const getMenuItemById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const item = await prisma.menuItem.findUnique({
      where: { id: req.params.id },
      include: { category: true },
    });

    if (!item) {
      sendError(res, 'Menu item not found', 404);
      return;
    }

    sendSuccess(res, item, 'Menu item retrieved');
  } catch (err) {
    next(err);
  }
};

export const createMenuItem = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = createMenuItemSchema.parse(req.body);

    const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!category) {
      sendError(res, 'Category not found', 404);
      return;
    }

    const item = await prisma.menuItem.create({
      data: { ...data, imageUrl: data.imageUrl ?? '' },
      include: { category: true },
    });

    sendSuccess(res, item, 'Menu item created', 201);
  } catch (err) {
    next(err);
  }
};

export const updateMenuItem = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = updateMenuItemSchema.parse(req.body);

    if (data.categoryId) {
      const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
      if (!category) {
        sendError(res, 'Category not found', 404);
        return;
      }
    }

    const item = await prisma.menuItem.update({
      where: { id: req.params.id },
      data,
      include: { category: true },
    });

    sendSuccess(res, item, 'Menu item updated');
  } catch (err) {
    next(err);
  }
};

export const deleteMenuItem = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    await prisma.menuItem.delete({ where: { id: req.params.id } });
    sendSuccess(res, null, 'Menu item deleted');
  } catch (err) {
    next(err);
  }
};

export const toggleMenuItemAvailability = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const item = await prisma.menuItem.findUnique({ where: { id: req.params.id } });
    if (!item) {
      sendError(res, 'Menu item not found', 404);
      return;
    }

    const updated = await prisma.menuItem.update({
      where: { id: req.params.id },
      data: { available: !item.available },
      include: { category: true },
    });

    sendSuccess(res, updated, `Menu item marked as ${updated.available ? 'available' : 'unavailable'}`);
  } catch (err) {
    next(err);
  }
};
