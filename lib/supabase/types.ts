export type UserRole = 'customer' | 'admin';
export type ProductType = 'standard' | 'customizable';
export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: UserRole;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface Product {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  base_price: number;
  product_type: ProductType;
  is_active: boolean;
  created_at: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  sort_order: number;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  sku: string | null;
  size: string | null;
  color: string | null;
  price_override: number | null;
  stock: number;
}

export interface ProductWithRelations extends Product {
  category?: Category | null;
  images?: ProductImage[];
  variants?: ProductVariant[];
}

export interface Order {
  id: string;
  user_id: string;
  status: OrderStatus;
  total: number;
  payment_method: string;
  shipping_name: string;
  shipping_phone: string;
  shipping_address: string;
  shipping_city: string;
  notes: string | null;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  saved_design_id: string | null;
  name_snapshot: string;
  unit_price: number;
  quantity: number;
}

export interface OrderWithItems extends Order {
  items?: OrderItem[];
  profile?: Pick<Profile, 'id' | 'full_name' | 'phone'> | null;
}

// Phase 2 types
export interface DesignTemplate {
  id: string;
  product_id: string | null;
  kind: 'jacket' | 'uniform';
  name: string;
  base_image_url: string | null;
  is_active: boolean;
}

export interface TemplatePart {
  id: string;
  template_id: string;
  part_key: string;
  label: string;
  layer_image_url: string | null;
  allowed_colors: string[];
  allowed_materials: string[];
  sort_order: number;
}

export interface SavedDesign {
  id: string;
  user_id: string;
  template_id: string | null;
  config: Record<string, unknown>;
  preview_url: string | null;
  created_at: string;
}

export interface TryonPhoto {
  id: string;
  user_id: string;
  file_path: string;
  created_at: string;
}
