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

// Phase 2 B2B, CRM, Quotations, CMS & Audit types
export type BuyerStatus = 'lead' | 'active' | 'vip' | 'inactive' | 'blocked';

export type InquiryStatus =
  | 'New'
  | 'Contacted'
  | 'Qualified'
  | 'Quotation Sent'
  | 'Negotiation'
  | 'Sample Requested'
  | 'Converted'
  | 'Rejected'
  | 'Archived';

export type RfqStatus =
  | 'New'
  | 'Under Review'
  | 'Quoted'
  | 'Approved'
  | 'Declined'
  | 'Archived';

export type QuotationStatus =
  | 'Draft'
  | 'Sent'
  | 'Viewed'
  | 'Accepted'
  | 'Rejected'
  | 'Expired';

export type ContactStatus = 'new' | 'read' | 'replied' | 'archived';

export interface Buyer {
  id: string;
  profile_id: string | null;
  contact_name: string;
  company_name: string;
  email: string;
  phone: string | null;
  country: string | null;
  website: string | null;
  status: BuyerStatus;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface AttachmentMeta {
  path: string;
  name: string;
  mime_type: string;
  size_bytes: number;
}

export interface Inquiry {
  id: string;
  buyer_id: string | null;
  name: string;
  company: string;
  business_email: string;
  phone: string;
  country: string;
  website: string | null;
  product_id: string | null;
  product_name: string | null;
  inquiry_type: string;
  estimated_quantity: number | null;
  material_requirements: string | null;
  customization_requirements: string | null;
  target_market: string | null;
  additional_message: string | null;
  attachments: AttachmentMeta[];
  status: InquiryStatus;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
}

export interface InquiryNote {
  id: string;
  inquiry_id: string;
  author_id: string | null;
  note: string;
  created_at: string;
  author?: Pick<Profile, 'id' | 'full_name'> | null;
}

export interface InquiryHistoryItem {
  id: string;
  inquiry_id: string;
  actor_id: string | null;
  action: string;
  from_value: string | null;
  to_value: string | null;
  created_at: string;
  actor?: Pick<Profile, 'id' | 'full_name'> | null;
}

export interface Rfq {
  id: string;
  buyer_id: string | null;
  inquiry_id: string | null;
  profile_id: string | null;
  buyer_name: string;
  company: string;
  email: string;
  phone: string;
  category_id: string | null;
  product_specifications: string;
  material: string;
  colors: string | null;
  sizes: string | null;
  quantity: number;
  branding_requirements: string | null;
  packaging_requirements: string | null;
  destination_country: string;
  reference_images: AttachmentMeta[];
  additional_instructions: string | null;
  status: RfqStatus;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
  category?: Pick<Category, 'id' | 'name' | 'slug'> | null;
}

export interface QuotationItem {
  id: string;
  quotation_id: string;
  product_id: string | null;
  title: string;
  specifications: string | null;
  quantity: number;
  unit_price: number;
  line_total: number;
  sort_order: number;
}

export interface Quotation {
  id: string;
  quote_number: string;
  buyer_id: string;
  inquiry_id: string | null;
  rfq_id: string | null;
  status: QuotationStatus;
  currency: string;
  subtotal: number;
  shipping_cost: number;
  discount: number;
  total: number;
  valid_until: string;
  payment_terms: string;
  delivery_terms: string;
  notes: string | null;
  created_by: string | null;
  sent_at: string | null;
  created_at: string;
  updated_at: string;
  buyer?: Buyer | null;
  items?: QuotationItem[];
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: ContactStatus;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface WebsiteContent {
  id: string;
  key: string;
  section: string;
  title: string | null;
  subtitle: string | null;
  body: string | null;
  data: Record<string, unknown>;
  is_published: boolean;
  updated_by: string | null;
  updated_at: string;
}

export interface MediaAsset {
  id: string;
  bucket: string;
  file_path: string;
  public_url: string;
  file_name: string;
  mime_type: string | null;
  size_bytes: number | null;
  folder: string;
  uploaded_by: string | null;
  created_at: string;
}

export interface AdminActivityLog {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  actor?: Pick<Profile, 'id' | 'full_name'> | null;
}

