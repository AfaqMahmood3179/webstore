-- 0001_initial_schema.sql
-- Core schema for Phase 1 + Phase 2 forward-compatible tables

create extension if not exists "pgcrypto";

-- Roles and profiles
create type user_role as enum ('customer', 'admin');

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role user_role not null default 'customer',
  created_at timestamptz default now()
);

-- Helper: is the current user an admin?
create or replace function is_admin() returns boolean
language sql security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

-- Auto-create profile on sign up
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name, phone)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'phone'
  );
  return new;
end; $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- Prevent non-admin users from modifying their own role
create or replace function prevent_profile_role_change() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role then
    if auth.uid() is not null and not is_admin() then
      raise exception 'Permission denied: users cannot change their own role.';
    end if;
  end if;
  return new;
end; $$;

create trigger check_profile_role_change
  before update on profiles
  for each row execute function prevent_profile_role_change();

-- Catalog
create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  parent_id uuid references categories(id) on delete set null,
  sort_order int default 0,
  is_active boolean default true
);

create type product_type as enum ('standard', 'customizable');

create table products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references categories(id) on delete set null,
  name text not null,
  slug text unique not null,
  description text,
  base_price numeric(10,2) not null check (base_price >= 0),
  product_type product_type not null default 'standard',
  is_active boolean default true,
  created_at timestamptz default now()
);

create table product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id) on delete cascade,
  url text not null,
  sort_order int default 0
);

create table product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id) on delete cascade,
  sku text unique,
  size text,
  color text,
  price_override numeric(10,2) check (price_override is null or price_override >= 0),
  stock int not null default 0 check (stock >= 0)
);

-- Orders
create type order_status as enum ('pending','confirmed','shipped','delivered','cancelled');

create table orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete set null,
  status order_status not null default 'pending',
  total numeric(10,2) not null check (total >= 0),
  payment_method text not null default 'cod',
  shipping_name text not null,
  shipping_phone text not null,
  shipping_address text not null,
  shipping_city text not null,
  notes text,
  created_at timestamptz default now()
);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  variant_id uuid references product_variants(id) on delete set null,
  saved_design_id uuid,
  name_snapshot text not null,
  unit_price numeric(10,2) not null check (unit_price >= 0),
  quantity int not null check (quantity > 0)
);

-- Phase 2 tables (created now, left unused in Phase 1)
create table design_templates (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id) on delete set null,
  kind text not null,
  name text not null,
  base_image_url text,
  is_active boolean default true
);

create table template_parts (
  id uuid primary key default gen_random_uuid(),
  template_id uuid references design_templates(id) on delete cascade,
  part_key text not null,
  label text not null,
  layer_image_url text,
  allowed_colors jsonb default '[]',
  allowed_materials jsonb default '[]',
  sort_order int default 0
);

create table saved_designs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  template_id uuid references design_templates(id) on delete set null,
  config jsonb not null,
  preview_url text,
  created_at timestamptz default now()
);

create table tryon_photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  file_path text not null,
  created_at timestamptz default now()
);

-- Indexes for common queries
create index idx_categories_sort on categories (sort_order, name);
create index idx_products_category on products (category_id);
create index idx_products_active_created on products (is_active, created_at desc);
create index idx_product_images_product on product_images (product_id, sort_order);
create index idx_product_variants_product on product_variants (product_id);
create index idx_orders_user_created on orders (user_id, created_at desc);
create index idx_orders_status_created on orders (status, created_at desc);
create index idx_order_items_order on order_items (order_id);
