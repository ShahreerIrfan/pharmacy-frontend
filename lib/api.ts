import api from './axios';
import type {
  AuthResponse, User, Address, Notification,
  Medicine, Category, Brand, Supplier,
  Cart, CartItem,
  Prescription,
  Order, Coupon,
  Payment,
  Delivery,
  InventoryBatch,
  DashboardData,
  PaginatedResponse,
} from './types';

// ── Auth ──────────────────────────────────────────────────────
export const authAPI = {
  register: (data: Record<string, string>) => api.post<AuthResponse>('/auth/register/', data),
  login: (email: string, password: string) => api.post<AuthResponse>('/auth/login/', { email, password }),
  logout: (refresh: string) => api.post('/auth/logout/', { refresh }),
  refreshToken: (refresh: string) => api.post('/auth/token/refresh/', { refresh }),
  getProfile: () => api.get<User>('/auth/profile/'),
  updateProfile: (data: Partial<User>) => api.patch<User>('/auth/profile/', data),
  changePassword: (data: { old_password: string; new_password: string; confirm_password: string }) =>
    api.post('/auth/change-password/', data),
  getAddresses: () => api.get<Address[]>('/auth/addresses/'),
  createAddress: (data: Partial<Address>) => api.post<Address>('/auth/addresses/', data),
  updateAddress: (id: number, data: Partial<Address>) => api.patch<Address>(`/auth/addresses/${id}/`, data),
  deleteAddress: (id: number) => api.delete(`/auth/addresses/${id}/`),
  getUsers: (params?: Record<string, string>) => api.get<PaginatedResponse<User>>('/auth/users/', { params }),
  getNotifications: () => api.get<Notification[]>('/auth/notifications/'),
  markAllRead: () => api.post('/auth/notifications/mark-read/'),
  markRead: (id: number) => api.post(`/auth/notifications/${id}/mark-read/`),
};

// ── Medicines ─────────────────────────────────────────────────
export const medicineAPI = {
  list: (params?: Record<string, string | number>) => api.get<PaginatedResponse<Medicine>>('/medicines/', { params }),
  manage: (params?: Record<string, string | number>) => api.get<PaginatedResponse<Medicine>>('/medicines/manage/', { params }),
  get: (id: number) => api.get<Medicine>(`/medicines/${id}/`),
  create: (data: FormData) => api.post<Medicine>('/medicines/manage/', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id: number, data: FormData | Record<string, unknown>) =>
    api.patch<Medicine>(`/medicines/${id}/manage/`, data,
      data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {}),
  delete: (id: number) => api.delete(`/medicines/${id}/manage/`),
  // Categories
  getCategories: () => api.get<Category[]>('/medicines/categories/'),
  createCategory: (data: Partial<Category>) => api.post<Category>('/medicines/categories/', data),
  updateCategory: (id: number, data: Partial<Category>) => api.patch<Category>(`/medicines/categories/${id}/`, data),
  deleteCategory: (id: number) => api.delete(`/medicines/categories/${id}/`),
  // Brands
  getBrands: () => api.get<Brand[]>('/medicines/brands/'),
  createBrand: (data: Partial<Brand>) => api.post<Brand>('/medicines/brands/', data),
  updateBrand: (id: number, data: Partial<Brand>) => api.patch<Brand>(`/medicines/brands/${id}/`, data),
  deleteBrand: (id: number) => api.delete(`/medicines/brands/${id}/`),
  // Suppliers
  getSuppliers: () => api.get<Supplier[]>('/medicines/suppliers/'),
  createSupplier: (data: Partial<Supplier>) => api.post<Supplier>('/medicines/suppliers/', data),
  updateSupplier: (id: number, data: Partial<Supplier>) => api.patch<Supplier>(`/medicines/suppliers/${id}/`, data),
  deleteSupplier: (id: number) => api.delete(`/medicines/suppliers/${id}/`),
};

// ── Inventory ─────────────────────────────────────────────────
export const inventoryAPI = {
  getBatches: (params?: Record<string, string>) => api.get<PaginatedResponse<InventoryBatch>>('/inventory/batches/', { params }),
  createBatch: (data: Partial<InventoryBatch>) => api.post<InventoryBatch>('/inventory/batches/', data),
  getLowStock: () => api.get('/inventory/low-stock/'),
  getOutOfStock: () => api.get('/inventory/out-of-stock/'),
  getNearExpiry: () => api.get('/inventory/near-expiry/'),
  getExpired: () => api.get('/inventory/expired/'),
};

// ── Prescriptions ─────────────────────────────────────────────
export const prescriptionAPI = {
  list: (params?: Record<string, string>) => api.get<PaginatedResponse<Prescription>>('/prescriptions/', { params }),
  get: (id: number) => api.get<Prescription>(`/prescriptions/${id}/`),
  upload: (data: FormData) =>
    api.post<Prescription>('/prescriptions/', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  review: (id: number, data: { status: string; review_note?: string }) =>
    api.post<Prescription>(`/prescriptions/${id}/review/`, data),
};

// ── Cart ──────────────────────────────────────────────────────
export const cartAPI = {
  get: () => api.get<Cart>('/cart/'),
  clear: () => api.delete('/cart/'),
  addItem: (medicine_id: number, quantity: number) => api.post<Cart>('/cart/items/', { medicine_id, quantity }),
  updateItem: (item_id: number, quantity: number) => api.put<Cart>(`/cart/items/${item_id}/`, { quantity }),
  removeItem: (item_id: number) => api.delete<Cart>(`/cart/items/${item_id}/`),
  applyCoupon: (code: string) => api.post('/cart/apply-coupon/', { code }),
};

// ── Orders ────────────────────────────────────────────────────
export const orderAPI = {
  list: (params?: Record<string, string>) => api.get<PaginatedResponse<Order>>('/orders/', { params }),
  get: (id: number) => api.get<Order>(`/orders/${id}/`),
  create: (data: Record<string, unknown>) => api.post<Order>('/orders/create/', data),
  updateStatus: (id: number, status: string, note?: string) =>
    api.post<Order>(`/orders/${id}/status/`, { status, note }),
  getCoupons: () => api.get<Coupon[]>('/orders/coupons/'),
  createCoupon: (data: Partial<Coupon>) => api.post<Coupon>('/orders/coupons/', data),
  updateCoupon: (id: number, data: Partial<Coupon>) => api.patch<Coupon>(`/orders/coupons/${id}/`, data),
  deleteCoupon: (id: number) => api.delete(`/orders/coupons/${id}/`),
};

// ── Payments ──────────────────────────────────────────────────
export const paymentAPI = {
  list: () => api.get<PaginatedResponse<Payment>>('/payments/'),
  get: (id: number) => api.get<Payment>(`/payments/${id}/`),
  confirm: (id: number, transaction_id?: string) => api.post<Payment>(`/payments/${id}/confirm/`, { transaction_id }),
};

// ── Delivery ──────────────────────────────────────────────────
export const deliveryAPI = {
  list: () => api.get<PaginatedResponse<Delivery>>('/delivery/'),
  get: (id: number) => api.get<Delivery>(`/delivery/${id}/`),
  create: (data: Partial<Delivery>) => api.post<Delivery>('/delivery/', data),
  update: (id: number, data: Partial<Delivery>) => api.patch<Delivery>(`/delivery/${id}/`, data),
  updateStatus: (id: number, status: string, notes?: string) =>
    api.post<Delivery>(`/delivery/${id}/status/`, { status, notes }),
};

// ── Reports ───────────────────────────────────────────────────
export const reportAPI = {
  getSales: (days?: number) => api.get('/reports/sales/', { params: { days } }),
  getInventory: () => api.get('/reports/inventory/'),
  getCustomers: () => api.get('/reports/customers/'),
};

// ── Dashboard ─────────────────────────────────────────────────
export const dashboardAPI = {
  getAdmin: () => api.get<DashboardData>('/dashboard/admin/'),
  getDelivery: () => api.get('/dashboard/delivery/'),
};
