// User & Auth
export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  phone: string;
  role: 'admin' | 'pharmacist' | 'customer' | 'delivery';
  avatar_url: string;
  is_verified: boolean;
  created_at: string;
  customer_profile?: CustomerProfile;
  addresses?: Address[];
}

export interface CustomerProfile {
  date_of_birth?: string;
  gender?: string;
  loyalty_points: number;
  total_orders: number;
  total_spent: string;
}

export interface Address {
  id: number;
  type: string;
  street: string;
  city: string;
  state: string;
  zip_code: string;
  country: string;
  is_default: boolean;
}

export interface AuthResponse {
  user: User;
  access: string;
  refresh: string;
}

// Medicine
export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  icon: string;
  image?: string;
  is_active: boolean;
  medicine_count: number;
}

export interface Brand {
  id: number;
  name: string;
  description: string;
  country: string;
  logo?: string;
  is_active: boolean;
}

export interface Supplier {
  id: number;
  name: string;
  contact_person: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  country: string;
  is_active: boolean;
}

export interface Medicine {
  id: number;
  name: string;
  generic_name: string;
  brand?: number;
  brand_name?: string;
  category?: number;
  category_name?: string;
  description: string;
  price: string;
  discount_price?: string;
  effective_price: string;
  discount_percentage: number;
  stock_quantity: number;
  dosage_form: string;
  strength: string;
  manufacturer: string;
  expiry_date?: string;
  prescription_required: boolean;
  side_effects: string;
  usage_instructions: string;
  storage_instructions: string;
  image?: string;
  image_url: string;
  image_display: string;
  sku: string;
  barcode: string;
  status: string;
  is_featured: boolean;
  is_low_stock: boolean;
  is_out_of_stock: boolean;
  created_at: string;
  updated_at: string;
}

// Cart
export interface CartItem {
  id: number;
  medicine: number;
  medicine_detail: Medicine;
  quantity: number;
  unit_price: string;
  subtotal: string;
  added_at: string;
}

export interface Cart {
  id: number;
  items: CartItem[];
  total_items: number;
  subtotal: string;
  updated_at: string;
}

// Prescription
export interface Prescription {
  id: number;
  customer: number;
  customer_name: string;
  customer_email: string;
  image?: string;
  image_url?: string;
  notes: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewed_by?: number;
  reviewed_by_name?: string;
  review_note: string;
  reviewed_at?: string;
  created_at: string;
  updated_at: string;
}

// Order
export interface OrderItem {
  id: number;
  medicine: number;
  medicine_detail: Medicine;
  quantity: number;
  price: string;
  discount_price?: string;
  subtotal: string;
}

export interface OrderStatusHistory {
  id: number;
  status: string;
  note: string;
  updated_by_name: string;
  created_at: string;
}

export interface Order {
  id: number;
  order_number: string;
  customer: number;
  customer_name: string;
  customer_email: string;
  status: OrderStatus;
  subtotal: string;
  discount: string;
  delivery_charge: string;
  tax: string;
  total: string;
  delivery_address: string;
  coupon?: number;
  coupon_discount: string;
  payment_method: string;
  notes: string;
  items: OrderItem[];
  status_history: OrderStatusHistory[];
  created_at: string;
  updated_at: string;
}

export type OrderStatus =
  | 'pending' | 'confirmed' | 'processing' | 'packed'
  | 'shipped' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'returned';

// Payment
export interface Payment {
  id: number;
  order: number;
  order_number: string;
  method: string;
  status: string;
  amount: string;
  transaction_id: string;
  paid_at?: string;
  created_at: string;
}

// Delivery
export interface Delivery {
  id: number;
  order: number;
  order_number: string;
  order_address: string;
  order_total: string;
  customer_name: string;
  customer_phone: string;
  delivery_person?: number;
  delivery_person_name?: string;
  status: string;
  estimated_date?: string;
  actual_date?: string;
  notes: string;
  tracking_number: string;
  created_at: string;
  updated_at: string;
}

// Inventory
export interface InventoryBatch {
  id: number;
  medicine: number;
  medicine_name: string;
  batch_number: string;
  quantity: number;
  transaction_type: string;
  manufacturing_date?: string;
  expiry_date?: string;
  supplier?: number;
  supplier_name?: string;
  purchase_price?: string;
  notes: string;
  created_by?: number;
  created_by_name?: string;
  created_at: string;
}

// Coupon
export interface Coupon {
  id: number;
  code: string;
  type: 'percentage' | 'fixed';
  value: string;
  min_order_amount: string;
  max_discount?: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  usage_limit?: number;
  used_count: number;
}

// Notification
export interface Notification {
  id: number;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
}

// Dashboard
export interface DashboardStats {
  total_revenue: number;
  monthly_revenue: number;
  total_orders: number;
  pending_orders: number;
  processing_orders: number;
  delivered_orders: number;
  total_customers: number;
  total_medicines: number;
  active_medicines: number;
  low_stock: number;
  out_of_stock: number;
  near_expiry: number;
  expired: number;
  pending_prescriptions: number;
  total_staff: number;
}

export interface MonthlySales {
  month: string;
  revenue: number;
  orders: number;
}

export interface DashboardData {
  stats: DashboardStats;
  monthly_sales: MonthlySales[];
  order_status_distribution: { status: string; count: number }[];
  recent_orders: Order[];
}

// API Pagination
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
