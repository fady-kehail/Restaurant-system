export type UserRole = 'ADMIN' | 'WAITER' | 'KITCHEN';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  _count?: { menuItems: number };
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  available: boolean;
  categoryId: string;
  category: Category;
  createdAt: string;
  updatedAt: string;
}

export type TableStatus = 'AVAILABLE' | 'OCCUPIED' | 'RESERVED';
export type OrderStatus = 'PENDING' | 'IN_PROGRESS' | 'READY' | 'COMPLETED' | 'CANCELLED';
export type OrderItemStatus = 'PENDING' | 'PREPARING' | 'READY';

export interface Table {
  id: string;
  number: number;
  capacity: number;
  status: TableStatus;
  createdAt: string;
  updatedAt: string;
  orders?: Order[];
}

export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  quantity: number;
  price: number;
  status: OrderItemStatus;
  menuItem: MenuItem;
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  tableId: string;
  waiterId: string;
  status: OrderStatus;
  totalPrice: number;
  notes?: string;
  table: Table;
  waiter: Pick<User, 'id' | 'name' | 'email'>;
  orderItems: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  message: string;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
}

export interface DashboardStats {
  todayRevenue: number;
  totalOrdersToday: number;
  ordersByStatus: { name: string; value: number }[];
  topItems: { name: string; quantity: number }[];
  recentOrders: Order[];
  tableStats: { status: string; _count: { _all: number } }[];
}

export interface RevenueDay {
  date: string;
  revenue: number;
  orders: number;
}

export interface TopItem {
  id: string;
  name: string;
  category: string;
  price: number;
  totalOrdered: number;
  orderCount: number;
  revenue: number;
}
