import { Request } from 'express';

export interface AuthPayload {
  userId: string;
  role: 'ADMIN' | 'WAITER' | 'KITCHEN';
}

export interface AuthRequest extends Request {
  user?: AuthPayload;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  message: string;
}

export type UserRole = 'ADMIN' | 'WAITER' | 'KITCHEN';
export type TTableStatus = 'AVAILABLE' | 'OCCUPIED' | 'RESERVED';
export type TOrderStatus = 'PENDING' | 'IN_PROGRESS' | 'READY' | 'COMPLETED' | 'CANCELLED';
export type TOrderItemStatus = 'PENDING' | 'PREPARING' | 'READY';
