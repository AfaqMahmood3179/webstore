-- 0002_rls_and_storage.sql
-- Enable Row Level Security on every table and configure storage buckets

alter table profiles enable row level security;
alter table categories enable row level security;
alter table products enable row level security;
alter table product_images enable row level security;
alter table product_variants enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table design_templates enable row level security;
alter table template_parts enable row level security;
alter table saved_designs enable row level security;
alter table tryon_photos enable row level security;

-- PROFILES
create policy "Users can view own profile"
  on profiles for select
  using (auth.uid() = id or is_admin());

create policy "Users can update own profile"
  on profiles for update
  using (auth.uid() = id or is_admin())
  with check (auth.uid() = id or is_admin());

-- CATEGORIES
create policy "Public can view active categories"
  on categories for select
  using (is_active = true or is_admin());

create policy "Admins can insert categories"
  on categories for insert
  with check (is_admin());

create policy "Admins can update categories"
  on categories for update
  using (is_admin())
  with check (is_admin());

create policy "Admins can delete categories"
  on categories for delete
  using (is_admin());

-- PRODUCTS
create policy "Public can view active products"
  on products for select
  using (is_active = true or is_admin());

create policy "Admins can insert products"
  on products for insert
  with check (is_admin());

create policy "Admins can update products"
  on products for update
  using (is_admin())
  with check (is_admin());

create policy "Admins can delete products"
  on products for delete
  using (is_admin());

-- PRODUCT IMAGES
create policy "Public can view images of active products"
  on product_images for select
  using (
    is_admin()
    or exists (
      select 1 from products p
      where p.id = product_id and p.is_active = true
    )
  );

create policy "Admins can insert product images"
  on product_images for insert
  with check (is_admin());

create policy "Admins can update product images"
  on product_images for update
  using (is_admin())
  with check (is_admin());

create policy "Admins can delete product images"
  on product_images for delete
  using (is_admin());

-- PRODUCT VARIANTS
create policy "Public can view variants of active products"
  on product_variants for select
  using (
    is_admin()
    or exists (
      select 1 from products p
      where p.id = product_id and p.is_active = true
    )
  );

create policy "Admins can insert product variants"
  on product_variants for insert
  with check (is_admin());

create policy "Admins can update product variants"
  on product_variants for update
  using (is_admin())
  with check (is_admin());

create policy "Admins can delete product variants"
  on product_variants for delete
  using (is_admin());

-- ORDERS
create policy "Users can view own orders"
  on orders for select
  using (auth.uid() = user_id or is_admin());

create policy "Users can create own orders"
  on orders for insert
  with check (auth.uid() = user_id);

create policy "Admins can update orders"
  on orders for update
  using (is_admin())
  with check (is_admin());

create policy "Admins can delete orders"
  on orders for delete
  using (is_admin());

-- ORDER ITEMS
create policy "Users can view own order items"
  on order_items for select
  using (
    exists (
      select 1 from orders o
      where o.id = order_id and (o.user_id = auth.uid() or is_admin())
    )
  );

create policy "Users can insert own order items"
  on order_items for insert
  with check (
    exists (
      select 1 from orders o
      where o.id = order_id and o.user_id = auth.uid()
    )
  );

create policy "Admins can update order items"
  on order_items for update
  using (is_admin())
  with check (is_admin());

create policy "Admins can delete order items"
  on order_items for delete
  using (is_admin());

-- PHASE 2: DESIGN TEMPLATES & PARTS
create policy "Public can view active design templates"
  on design_templates for select
  using (is_active = true or is_admin());

create policy "Admins can manage design templates"
  on design_templates for all
  using (is_admin())
  with check (is_admin());

create policy "Public can view parts of active templates"
  on template_parts for select
  using (
    is_admin()
    or exists (
      select 1 from design_templates t
      where t.id = template_id and t.is_active = true
    )
  );

create policy "Admins can manage template parts"
  on template_parts for all
  using (is_admin())
  with check (is_admin());

-- PHASE 2: SAVED DESIGNS
create policy "Users can view own saved designs"
  on saved_designs for select
  using (auth.uid() = user_id or is_admin());

create policy "Users can insert own saved designs"
  on saved_designs for insert
  with check (auth.uid() = user_id);

create policy "Users can update own saved designs"
  on saved_designs for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own saved designs"
  on saved_designs for delete
  using (auth.uid() = user_id);

-- PHASE 2: TRYON PHOTOS
create policy "Users can manage own tryon photos"
  on tryon_photos for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- STORAGE BUCKETS
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

insert into storage.buckets (id, name, public)
values ('user-uploads', 'user-uploads', false)
on conflict (id) do update set public = false;

-- Storage policies: product-images (public read, admin write)
create policy "Public read product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

create policy "Admins can upload product images"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and public.is_admin());

create policy "Admins can update product images"
  on storage.objects for update
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

create policy "Admins can delete product images"
  on storage.objects for delete
  using (bucket_id = 'product-images' and public.is_admin());

-- Storage policies: user-uploads (private per-user folder user-uploads/{user_id}/...)
create policy "Users can read own uploads"
  on storage.objects for select
  using (
    bucket_id = 'user-uploads'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can upload to own folder"
  on storage.objects for insert
  with check (
    bucket_id = 'user-uploads'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can update own uploads"
  on storage.objects for update
  using (
    bucket_id = 'user-uploads'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'user-uploads'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can delete own uploads"
  on storage.objects for delete
  using (
    bucket_id = 'user-uploads'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );
