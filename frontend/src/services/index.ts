import api from './api';
import {
  ApiResponse, User, Category, MenuItem, Table, Order,
  DashboardStats, RevenueDay, TopItem, OrderStatus, OrderItemStatus, TableStatus,
} from '../types';

// Auth
export const authService = {
  login: (email: string, password: string) =>
    api.post<ApiResponse<{ accessToken: string; refreshToken: string; user: User }>>('/auth/login', { email, password }),
  getMe: () => api.get<ApiResponse<User>>('/auth/me'),
};

// Users
export const userService = {
  getAll: () => api.get<ApiResponse<User[]>>('/users'),
  getById: (id: string) => api.get<ApiResponse<User>>(`/users/${id}`),
  create: (data: { name: string; email: string; password: string; role: string }) =>
    api.post<ApiResponse<User>>('/users', data),
  update: (id: string, data: Partial<User & { password: string }>) =>
    api.put<ApiResponse<User>>(`/users/${id}`, data),
  delete: (id: string) => api.delete<ApiResponse<null>>(`/users/${id}`),
};

// Categories
export const categoryService = {
  getAll: () => api.get<ApiResponse<Category[]>>('/categories'),
  getById: (id: string) => api.get<ApiResponse<Category>>(`/categories/${id}`),
  create: (data: { name: string }) => api.post<ApiResponse<Category>>('/categories', data),
  update: (id: string, data: { name: string }) => api.put<ApiResponse<Category>>(`/categories/${id}`, data),
  delete: (id: string) => api.delete<ApiResponse<null>>(`/categories/${id}`),
};

// Menu Items
export const menuItemService = {
  getAll: (params?: { categoryId?: string; available?: boolean }) =>
    api.get<ApiResponse<MenuItem[]>>('/menu-items', { params }),
  getById: (id: string) => api.get<ApiResponse<MenuItem>>(`/menu-items/${id}`),
  create: (data: Omit<MenuItem, 'id' | 'category' | 'createdAt' | 'updatedAt'>) =>
    api.post<ApiResponse<MenuItem>>('/menu-items', data),
  update: (id: string, data: Partial<Omit<MenuItem, 'id' | 'category' | 'createdAt' | 'updatedAt'>>) =>
    api.put<ApiResponse<MenuItem>>(`/menu-items/${id}`, data),
  delete: (id: string) => api.delete<ApiResponse<null>>(`/menu-items/${id}`),
  toggleAvailability: (id: string) => api.patch<ApiResponse<MenuItem>>(`/menu-items/${id}/toggle`),
};

// Tables
export const tableService = {
  getAll: () => api.get<ApiResponse<Table[]>>('/tables'),
  getById: (id: string) => api.get<ApiResponse<Table>>(`/tables/${id}`),
  create: (data: { number: number; capacity: number; status?: TableStatus }) =>
    api.post<ApiResponse<Table>>('/tables', data),
  update: (id: string, data: Partial<{ number: number; capacity: number; status: TableStatus }>) =>
    api.put<ApiResponse<Table>>(`/tables/${id}`, data),
  updateStatus: (id: string, status: TableStatus) =>
    api.patch<ApiResponse<Table>>(`/tables/${id}/status`, { status }),
  delete: (id: string) => api.delete<ApiResponse<null>>(`/tables/${id}`),
};

// Orders
export const orderService = {
  getAll: (params?: { status?: string; tableId?: string; date?: string }) =>
    api.get<ApiResponse<Order[]>>('/orders', { params }),
  getActive: () => api.get<ApiResponse<Order[]>>('/orders/active'),
  getById: (id: string) => api.get<ApiResponse<Order>>(`/orders/${id}`),
  create: (data: { tableId: string; notes?: string; items: { menuItemId: string; quantity: number }[] }) =>
    api.post<ApiResponse<Order>>('/orders', data),
  updateStatus: (id: string, status: OrderStatus) =>
    api.patch<ApiResponse<Order>>(`/orders/${id}/status`, { status }),
  updateItemStatus: (orderId: string, itemId: string, status: OrderItemStatus) =>
    api.patch<ApiResponse<Order>>(`/orders/${orderId}/items/${itemId}/status`, { status }),
};

// Dashboard
export const dashboardService = {
  getStats: () => api.get<ApiResponse<DashboardStats>>('/dashboard'),
  getRevenue: () => api.get<ApiResponse<RevenueDay[]>>('/reports/revenue'),
  getTopItems: () => api.get<ApiResponse<TopItem[]>>('/reports/top-items'),
};
