import { z } from 'zod';

export const INQUIRY_STATUSES = [
  'New',
  'Contacted',
  'Qualified',
  'Quotation Sent',
  'Negotiation',
  'Sample Requested',
  'Converted',
  'Rejected',
  'Archived',
] as const;

export const RFQ_STATUSES = [
  'New',
  'Under Review',
  'Quoted',
  'Approved',
  'Declined',
  'Archived',
] as const;

export const BUYER_STATUSES = [
  'lead',
  'active',
  'vip',
  'inactive',
  'blocked',
] as const;

export const QUOTATION_STATUSES = [
  'Draft',
  'Sent',
  'Viewed',
  'Accepted',
  'Rejected',
  'Expired',
] as const;

export const CONTACT_STATUSES = ['new', 'read', 'replied', 'archived'] as const;

export const inquiryCreateSchema = z.object({
  name: z.string().trim().min(2, 'Your name is required.').max(120),
  company: z.string().trim().min(2, 'Company name is required.').max(150),
  business_email: z.string().trim().email('Valid business email is required.').max(160),
  phone: z.string().trim().min(5, 'Phone number is required.').max(40),
  country: z.string().trim().min(2, 'Country is required.').max(80),
  website: z.string().trim().max(200).optional().or(z.literal('')),
  product_id: z.string().uuid().nullable().optional(),
  product_name: z.string().trim().max(160).optional().or(z.literal('')),
  inquiry_type: z.string().trim().min(2, 'Inquiry type is required.').max(80),
  estimated_quantity: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : v),
    z.coerce.number().int().min(1, 'Estimated quantity must be at least 1.').nullable()
  ),
  material_requirements: z.string().trim().max(1500).optional().or(z.literal('')),
  customization_requirements: z.string().trim().max(1500).optional().or(z.literal('')),
  target_market: z.string().trim().max(200).optional().or(z.literal('')),
  additional_message: z.string().trim().max(3000).optional().or(z.literal('')),
});

export const inquiryStatusUpdateSchema = z.object({
  inquiryId: z.string().uuid(),
  status: z.enum(INQUIRY_STATUSES),
});

export const inquiryAssignSchema = z.object({
  inquiryId: z.string().uuid(),
  assignedTo: z.string().uuid().nullable(),
});

export const inquiryNoteSchema = z.object({
  inquiryId: z.string().uuid(),
  note: z.string().trim().min(1, 'Note cannot be empty.').max(2000),
});

export const rfqCreateSchema = z.object({
  buyer_name: z.string().trim().min(2, 'Your name is required.').max(120),
  company: z.string().trim().min(2, 'Company name is required.').max(150),
  email: z.string().trim().email('Valid email is required.').max(160),
  phone: z.string().trim().min(5, 'Phone number is required.').max(40),
  category_id: z.string().uuid('Please select a product category.'),
  product_specifications: z
    .string()
    .trim()
    .min(10, 'Please describe the product specifications.')
    .max(4000),
  material: z.string().trim().min(2, 'Material is required.').max(200),
  colors: z.string().trim().max(300).optional().or(z.literal('')),
  sizes: z.string().trim().max(300).optional().or(z.literal('')),
  quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1.'),
  branding_requirements: z.string().trim().max(1500).optional().or(z.literal('')),
  packaging_requirements: z.string().trim().max(1500).optional().or(z.literal('')),
  destination_country: z.string().trim().min(2, 'Destination country is required.').max(80),
  additional_instructions: z.string().trim().max(3000).optional().or(z.literal('')),
  inquiry_id: z.string().uuid().nullable().optional(),
});

export const rfqStatusUpdateSchema = z.object({
  rfqId: z.string().uuid(),
  status: z.enum(RFQ_STATUSES),
  internal_notes: z.string().trim().max(2000).optional().or(z.literal('')),
});

export const buyerSchema = z.object({
  contact_name: z.string().trim().min(2, 'Contact name is required.').max(120),
  company_name: z.string().trim().min(2, 'Company name is required.').max(150),
  email: z.string().trim().email('Valid email is required.').max(160),
  phone: z.string().trim().max(40).optional().or(z.literal('')),
  country: z.string().trim().max(80).optional().or(z.literal('')),
  website: z.string().trim().max(200).optional().or(z.literal('')),
  status: z.enum(BUYER_STATUSES).default('lead'),
  internal_notes: z.string().trim().max(4000).optional().or(z.literal('')),
  profile_id: z.string().uuid().nullable().optional(),
});

export const quotationItemInputSchema = z.object({
  product_id: z.string().uuid().nullable().optional(),
  title: z.string().trim().min(2, 'Item title is required.').max(200),
  specifications: z.string().trim().max(1500).optional().or(z.literal('')),
  quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1.'),
  unit_price: z.coerce.number().min(0, 'Unit price must be 0 or greater.'),
});

export const quotationCreateSchema = z.object({
  buyer_id: z.string().uuid('Please select a buyer.'),
  inquiry_id: z.string().uuid().nullable().optional(),
  rfq_id: z.string().uuid().nullable().optional(),
  currency: z.string().trim().min(3).max(6),
  shipping_cost: z.coerce.number().min(0, 'Shipping cost cannot be negative.'),
  discount: z.coerce.number().min(0, 'Discount cannot be negative.'),
  valid_until: z.string().trim().min(8, 'Validity date is required.'),
  payment_terms: z.string().trim().min(2, 'Payment terms are required.').max(1000),
  delivery_terms: z.string().trim().min(2, 'Delivery terms are required.').max(1000),
  notes: z.string().trim().max(2000).optional().or(z.literal('')),
  items: z.array(quotationItemInputSchema).min(1, 'Add at least one line item.'),
});

export const quotationStatusSchema = z.object({
  quotationId: z.string().uuid(),
  status: z.enum(QUOTATION_STATUSES),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, 'Your name is required.').max(120),
  email: z.string().trim().email('Valid email is required.').max(160),
  phone: z.string().trim().max(40).optional().or(z.literal('')),
  subject: z.string().trim().min(2, 'Subject is required.').max(180),
  message: z.string().trim().min(5, 'Message must be at least 5 characters.').max(3000),
});
