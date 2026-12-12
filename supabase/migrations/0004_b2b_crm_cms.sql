-- 0004_b2b_crm_cms.sql
-- Phase 2: B2B Inquiry Management, RFQ, Buyer CRM, Quotations, Contact Messages, Website CMS, Media Library, Audit Logs, Settings

-- Shared updated_at trigger
create or replace function touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Enums
create type buyer_status as enum ('lead', 'active', 'vip', 'inactive', 'blocked');

create type inquiry_status as enum (
  'New',
  'Contacted',
  'Qualified',
  'Quotation Sent',
  'Negotiation',
  'Sample Requested',
  'Converted',
  'Rejected',
  'Archived'
);

create type rfq_status as enum (
  'New',
  'Under Review',
  'Quoted',
  'Approved',
  'Declined',
  'Archived'
);

create type quotation_status as enum (
  'Draft',
  'Sent',
  'Viewed',
  'Accepted',
  'Rejected',
  'Expired'
);

create type contact_status as enum ('new', 'read', 'replied', 'archived');

-- Buyer CRM
create table buyers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references profiles(id) on delete set null,
  contact_name text not null,
  company_name text not null,
  email text unique not null,
  phone text,
  country text,
  website text,
  status buyer_status not null default 'lead',
  internal_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_buyers_updated_at
  before update on buyers
  for each row execute function touch_updated_at();

-- B2B Inquiries
create table inquiries (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid references buyers(id) on delete set null,
  name text not null,
  company text not null,
  business_email text not null,
  phone text not null,
  country text not null,
  website text,
  product_id uuid references products(id) on delete set null,
  product_name text,
  inquiry_type text not null,
  estimated_quantity int check (estimated_quantity is null or estimated_quantity > 0),
  material_requirements text,
  customization_requirements text,
  target_market text,
  additional_message text,
  attachments jsonb not null default '[]'::jsonb,
  status inquiry_status not null default 'New',
  assigned_to uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_inquiries_updated_at
  before update on inquiries
  for each row execute function touch_updated_at();

-- Internal inquiry notes
create table inquiry_notes (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references inquiries(id) on delete cascade,
  author_id uuid references profiles(id) on delete set null,
  note text not null,
  created_at timestamptz not null default now()
);

-- Inquiry audit history (status, assignment, notes)
create table inquiry_history (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references inquiries(id) on delete cascade,
  actor_id uuid references profiles(id) on delete set null,
  action text not null,
  from_value text,
  to_value text,
  created_at timestamptz not null default now()
);

-- Requests for Quotation (RFQs)
create table rfqs (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid references buyers(id) on delete set null,
  inquiry_id uuid references inquiries(id) on delete set null,
  profile_id uuid references profiles(id) on delete set null,
  buyer_name text not null,
  company text not null,
  email text not null,
  phone text not null,
  category_id uuid references categories(id) on delete set null,
  product_specifications text not null,
  material text not null,
  colors text,
  sizes text,
  quantity int not null check (quantity > 0),
  branding_requirements text,
  packaging_requirements text,
  destination_country text not null,
  reference_images jsonb not null default '[]'::jsonb,
  additional_instructions text,
  status rfq_status not null default 'New',
  internal_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_rfqs_updated_at
  before update on rfqs
  for each row execute function touch_updated_at();

-- Quotations
create table quotations (
  id uuid primary key default gen_random_uuid(),
  quote_number text unique not null,
  buyer_id uuid not null references buyers(id) on delete restrict,
  inquiry_id uuid references inquiries(id) on delete set null,
  rfq_id uuid references rfqs(id) on delete set null,
  status quotation_status not null default 'Draft',
  currency text not null default 'USD',
  subtotal numeric(12,2) not null default 0 check (subtotal >= 0),
  shipping_cost numeric(12,2) not null default 0 check (shipping_cost >= 0),
  discount numeric(12,2) not null default 0 check (discount >= 0),
  total numeric(12,2) not null default 0 check (total >= 0),
  valid_until date not null,
  payment_terms text not null,
  delivery_terms text not null,
  notes text,
  created_by uuid references profiles(id) on delete set null,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_quotations_updated_at
  before update on quotations
  for each row execute function touch_updated_at();

create table quotation_items (
  id uuid primary key default gen_random_uuid(),
  quotation_id uuid not null references quotations(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  title text not null,
  specifications text,
  quantity int not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  line_total numeric(12,2) not null check (line_total >= 0),
  sort_order int not null default 0
);

-- Contact Messages
create table contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  subject text not null,
  message text not null,
  status contact_status not null default 'new',
  internal_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_contact_messages_updated_at
  before update on contact_messages
  for each row execute function touch_updated_at();

-- Website CMS Content
create table website_content (
  id uuid primary key default gen_random_uuid(),
  key text unique not null,
  section text not null,
  title text,
  subtitle text,
  body text,
  data jsonb not null default '{}'::jsonb,
  is_published boolean not null default true,
  updated_by uuid references profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

create trigger trg_website_content_updated_at
  before update on website_content
  for each row execute function touch_updated_at();

-- Media Library
create table media_assets (
  id uuid primary key default gen_random_uuid(),
  bucket text not null default 'product-images',
  file_path text not null,
  public_url text not null,
  file_name text not null,
  mime_type text,
  size_bytes bigint,
  folder text not null default 'cms',
  uploaded_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Admin Audit / Activity Logs
create table admin_activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Store Non-Secret Operational Settings
create table store_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_by uuid references profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

create trigger trg_store_settings_updated_at
  before update on store_settings
  for each row execute function touch_updated_at();

-- Indexes
create index idx_buyers_email on buyers (lower(email));
create index idx_buyers_country_status on buyers (country, status);
create index idx_buyers_company on buyers (company_name);
create index idx_inquiries_status_created on inquiries (status, created_at desc);
create index idx_inquiries_buyer on inquiries (buyer_id);
create index idx_inquiries_assigned on inquiries (assigned_to);
create index idx_inquiry_notes_inquiry on inquiry_notes (inquiry_id, created_at desc);
create index idx_inquiry_history_inquiry on inquiry_history (inquiry_id, created_at desc);
create index idx_rfqs_status_created on rfqs (status, created_at desc);
create index idx_rfqs_buyer on rfqs (buyer_id);
create index idx_quotations_status_created on quotations (status, created_at desc);
create index idx_quotations_buyer on quotations (buyer_id);
create index idx_quotation_items_quote on quotation_items (quotation_id, sort_order);
create index idx_contact_messages_status on contact_messages (status, created_at desc);
create index idx_website_content_key on website_content (key);
create index idx_media_assets_created on media_assets (created_at desc);
create index idx_admin_logs_created on admin_activity_logs (created_at desc);
create index idx_admin_logs_entity on admin_activity_logs (entity_type, entity_id);

-- Initial Website CMS content (editable anytime from /admin/cms)
insert into website_content (key, section, title, subtitle, body, data) values
  (
    'hero',
    'homepage',
    'Crafted in Full-Grain Depth.',
    'Spatial Leather & Apparel Atelier',
    'Inspect handcrafted leather jackets, wallets, belts, and bags in interactive 3D, or request private-label OEM manufacturing for global retail and corporate teams.',
    '{"primaryCtaLabel":"Explore Drops","primaryCtaHref":"/shop","secondaryCtaLabel":"Request B2B Quote","secondaryCtaHref":"/inquiry","bannerImageUrl":""}'::jsonb
  ),
  (
    'about',
    'company',
    'Heritage Leather Craft Meets Export-Grade Apparel Manufacturing',
    'About Hide and Wear',
    'Hide and Wear combines full-grain leather tanning and artisanal stitching with modern private-label apparel production. From single retail drops to container-scale B2B uniform and jacket programs, every piece passes multi-stage quality inspection.',
    '{"highlights":["Full-grain cowhide, lambskin & vegetable-tanned hides","Private-label OEM & custom branding support","End-to-end sampling, bulk production & export logistics"]}'::jsonb
  ),
  (
    'services',
    'services',
    'Retail & B2B Manufacturing Services',
    'From Sampling to Worldwide Fulfillment',
    'Whether you are ordering one handcrafted jacket or launching a private-label outerwear line, our studio supports every stage.',
    '{"items":[{"title":"Private Label & OEM","description":"Custom patterns, hardware branding, woven labels, and bespoke leather finishes tailored to your brand."},{"title":"Corporate & Team Uniforms","description":"Custom embroidered polos, hoodies, shirts, caps, and bags built for schools, clubs, and enterprises."},{"title":"Sample Development","description":"Rapid prototype sampling with transparent tech-pack review before bulk production begins."},{"title":"Global Export & Logistics","description":"Export packaging, barcode labeling, and air or sea freight coordination for international buyers."}]}'::jsonb
  ),
  (
    'manufacturing',
    'capabilities',
    'Manufacturing Capabilities',
    'Built for Quality & Scale',
    'In-house pattern cutting, skiving, heavy-duty lockstitch assembly, embroidery, and final AQL quality audits.',
    '{"metrics":[{"label":"Quality Control","value":"Multi-Stage AQL"},{"label":"Customization","value":"OEM / Private Label"},{"label":"Product Lines","value":"Leather & Apparel"},{"label":"Global Buyers","value":"Export Ready"}]}'::jsonb
  ),
  (
    'faqs',
    'support',
    'Frequently Asked Questions',
    'Retail & Wholesale',
    'Answers to common questions about ready products, custom sampling, and wholesale quotations.',
    '{"items":[{"question":"Can international buyers submit a B2B inquiry or RFQ without an account?","answer":"Yes. Both the B2B Inquiry and Request for Quotation (RFQ) forms are open publicly without requiring registration."},{"question":"How are wholesale prices and MOQs determined?","answer":"Pricing, MOQ, lead time, and payment/delivery terms depend on material, customization, and volume. Our team prepares an official quotation after reviewing your specifications."},{"question":"Do ready retail products support Cash on Delivery?","answer":"Yes, ready retail orders within Pakistan support Cash on Delivery (COD)."}]}'::jsonb
  ),
  (
    'testimonials',
    'social_proof',
    'Trusted by Retail Customers & Global Buyers',
    'Client Feedback',
    'What retail shoppers and wholesale partners say about working with Hide and Wear.',
    '{"items":[{"author":"Tariq M.","role":"Retail Customer, Lahore","quote":"The full-grain moto jacket stitching and hardware feel built for decades."},{"author":"Elena R.","role":"Apparel Buyer, UK","quote":"Clean tech-pack communication, accurate leather swatches, and reliable export packing."}]}'::jsonb
  ),
  (
    'contact',
    'contact',
    'Get in Touch',
    'Retail Support & B2B Trade Desk',
    'Reach our sales and production team for retail order assistance, custom uniform projects, or wholesale partnerships.',
    '{"email":"sales@hideandwear.com","phone":"+92 300 0000000","whatsapp":"+92 300 0000000","address":"Leather & Apparel Industrial Zone, Sialkot / Lahore, Pakistan","hours":"Mon - Sat, 9:00 AM - 6:00 PM PKT"}'::jsonb
  ),
  (
    'footer',
    'layout',
    'Hide and Wear',
    'Handcrafted Leather Goods & Custom Apparel',
    'Spatial 3D shopping, photo try-on, nationwide COD, and global B2B private-label manufacturing.',
    '{"copyright":"Hide and Wear. All rights reserved."}'::jsonb
  ),
  (
    'social',
    'layout',
    'Social Links',
    '',
    '',
    '{"instagram":"","facebook":"","linkedin":"","whatsapp":""}'::jsonb
  ),
  (
    'seo',
    'metadata',
    'Hide and Wear — Handcrafted Leather Goods & Custom Apparel',
    '',
    'Shop handcrafted leather jackets, wallets, belts, bags, pants, and request B2B custom OEM leather and apparel manufacturing.',
    '{"keywords":"leather jackets, custom apparel, OEM leather manufacturer, B2B uniforms, custom hoodies, wholesale leather goods"}'::jsonb
  )
on conflict (key) do nothing;

-- Default non-secret store settings
insert into store_settings (key, value) values
  (
    'general',
    '{"storeName":"Hide and Wear","defaultRetailCurrency":"PKR","codEnabled":true,"b2bInquiriesEnabled":true,"rfqsEnabled":true,"notifyOnNewOrder":true,"notifyOnOrderStatus":true,"notifyOnInquiry":true,"notifyOnRfq":true,"notifyOnContact":true}'::jsonb
  )
on conflict (key) do nothing;
