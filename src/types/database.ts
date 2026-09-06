export type UserRole = 'ADMIN' | 'MANAGER' | 'KITCHEN' | 'STAFF';
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'SERVED' | 'CANCELLED';
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
export type PaymentMethod = 'CASH' | 'UPI' | 'CARD' | 'ONLINE';

export interface Cafe {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  address: string | null;
  phone: string | null;
  currency: string;
  currency_symbol: string;
  tax_rate: number;
  tax_name: string;
  is_ordering_enabled: boolean;
  default_prep_time_minutes: number;
  google_review_url?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  cafe_id: string | null;
  full_name: string | null;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  cafe?: Cafe | null;
}

export interface CafeTable {
  id: string;
  cafe_id: string;
  table_number: string;
  name: string | null;
  qr_token: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  cafe_id: string;
  name: string;
  description: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MenuItemOptionValue {
  id: string;
  option_id: string;
  name: string;
  price_modifier: number;
  is_default: boolean;
  is_available: boolean;
  display_order: number;
  created_at: string;
}

export interface MenuItemOption {
  id: string;
  menu_item_id: string;
  name: string;
  min_selections: number;
  max_selections: number;
  is_required: boolean;
  display_order: number;
  created_at: string;
  values?: MenuItemOptionValue[];
}

export interface MenuItem {
  id: string;
  cafe_id: string;
  category_id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  is_veg: boolean;
  is_bestseller: boolean;
  is_available: boolean;
  prep_time_minutes: number | null;
  display_order: number;
  created_at: string;
  updated_at: string;
  category?: Category;
  options?: MenuItemOption[];
}

export interface OrderItemOption {
  id: string;
  order_item_id: string;
  option_name: string;
  option_value_name: string;
  price_modifier: number;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  menu_item_id: string | null;
  item_name: string;
  unit_price: number;
  quantity: number;
  total_price: number;
  special_instructions: string | null;
  created_at: string;
  options?: OrderItemOption[];
}

export interface Order {
  id: string;
  cafe_id: string;
  table_id: string;
  order_number: string;
  order_access_token: string;
  status: OrderStatus;
  subtotal: number;
  tax_amount: number;
  total_amount: number;
  customer_name: string | null;
  customer_phone: string | null;
  special_instructions: string | null;
  created_at: string;
  updated_at: string;
  table?: CafeTable;
  cafe?: Cafe;
  items?: OrderItem[];
  payments?: Payment[];
  status_history?: OrderStatusHistory[];
}

export interface Payment {
  id: string;
  cafe_id: string;
  order_id: string;
  payment_method: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  transaction_ref: string | null;
  payment_gateway_response: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

export interface OrderStatusHistory {
  id: string;
  order_id: string;
  previous_status: OrderStatus | null;
  new_status: OrderStatus;
  changed_by: string | null;
  notes: string | null;
  created_at: string;
  profile?: Profile | null;
}
