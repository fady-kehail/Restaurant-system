import { z } from 'zod';

export const createCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required').max(100),
});

export const updateCategorySchema = createCategorySchema.partial();

export const createMenuItemSchema = z.object({
  name: z.string().min(1, 'Item name is required').max(200),
  price: z.number().positive('Price must be positive'),
  imageUrl: z.string().url('Must be a valid URL').or(z.string().length(0)).optional(),
  available: z.boolean().optional().default(true),
  categoryId: z.string().cuid('Invalid category ID'),
});

export const updateMenuItemSchema = createMenuItemSchema.partial();

export const createTableSchema = z.object({
  number: z.number().int().positive('Table number must be a positive integer'),
  capacity: z.number().int().positive('Capacity must be a positive integer'),
  status: z.enum(['AVAILABLE', 'OCCUPIED', 'RESERVED']).optional().default('AVAILABLE'),
});

export const updateTableSchema = createTableSchema.partial();

export const updateTableStatusSchema = z.object({
  status: z.enum(['AVAILABLE', 'OCCUPIED', 'RESERVED']),
});

export const createOrderSchema = z.object({
  tableId: z.string().cuid('Invalid table ID'),
  notes: z.string().max(500).optional(),
  items: z
    .array(
      z.object({
        menuItemId: z.string().cuid('Invalid menu item ID'),
        quantity: z.number().int().positive('Quantity must be a positive integer'),
      })
    )
    .min(1, 'Order must have at least one item'),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(['PENDING', 'IN_PROGRESS', 'READY', 'COMPLETED', 'CANCELLED']),
});

export const updateOrderItemStatusSchema = z.object({
  status: z.enum(['PENDING', 'PREPARING', 'READY']),
});

export const updateUserSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  email: z.string().email().optional(),
  password: z.string().min(6).optional(),
  role: z.enum(['ADMIN', 'WAITER', 'KITCHEN']).optional(),
});
