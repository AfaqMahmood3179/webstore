-- 0003_order_functions.sql
-- Authoritative server-side order creation that never trusts client totals

create or replace function create_cod_order(
  p_shipping_name text,
  p_shipping_phone text,
  p_shipping_address text,
  p_shipping_city text,
  p_notes text,
  p_payment_method text,
  p_items jsonb
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_order_id uuid;
  v_total numeric(10,2) := 0;
  v_item jsonb;
  v_product_id uuid;
  v_variant_id uuid;
  v_qty int;
  v_product record;
  v_variant record;
  v_unit_price numeric(10,2);
  v_snapshot text;
begin
  if v_user_id is null then
    raise exception 'Authentication required to place an order.';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Order must contain at least one item.';
  end if;

  if coalesce(nullif(trim(p_shipping_name), ''), '') = '' then
    raise exception 'Shipping name is required.';
  end if;

  -- Create order shell first with total = 0, then update with verified total
  insert into orders (
    user_id,
    status,
    total,
    payment_method,
    shipping_name,
    shipping_phone,
    shipping_address,
    shipping_city,
    notes
  ) values (
    v_user_id,
    'pending',
    0,
    coalesce(nullif(trim(p_payment_method), ''), 'cod'),
    trim(p_shipping_name),
    trim(p_shipping_phone),
    trim(p_shipping_address),
    trim(p_shipping_city),
    nullif(trim(coalesce(p_notes, '')), '')
  )
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_product_id := (v_item->>'productId')::uuid;
    v_variant_id := nullif(v_item->>'variantId', '')::uuid;
    v_qty := coalesce((v_item->>'quantity')::int, 0);

    if v_qty <= 0 then
      raise exception 'Invalid quantity for product %.', v_product_id;
    end if;

    select id, name, base_price, is_active
    into v_product
    from products
    where id = v_product_id;

    if not found or not v_product.is_active then
      raise exception 'Product % is unavailable.', v_product_id;
    end if;

    if v_variant_id is not null then
      select id, product_id, size, color, price_override, stock
      into v_variant
      from product_variants
      where id = v_variant_id and product_id = v_product_id
      for update;

      if not found then
        raise exception 'Selected variant not found for %.', v_product.name;
      end if;

      if v_variant.stock < v_qty then
        raise exception 'Insufficient stock for %.', v_product.name;
      end if;

      update product_variants
      set stock = stock - v_qty
      where id = v_variant.id;

      v_unit_price := coalesce(v_variant.price_override, v_product.base_price);
      v_snapshot := v_product.name
        || case
             when coalesce(v_variant.size, '') <> '' or coalesce(v_variant.color, '') <> ''
             then ' (' || trim(both ' / ' from concat_ws(' / ', nullif(v_variant.size, ''), nullif(v_variant.color, ''))) || ')'
             else ''
           end;
    else
      -- Fallback if a product has no variants configured
      if exists (select 1 from product_variants where product_id = v_product_id) then
        raise exception 'Please select a variant for %.', v_product.name;
      end if;
      v_unit_price := v_product.base_price;
      v_snapshot := v_product.name;
    end if;

    v_total := v_total + (v_unit_price * v_qty);

    insert into order_items (
      order_id,
      product_id,
      variant_id,
      name_snapshot,
      unit_price,
      quantity
    ) values (
      v_order_id,
      v_product_id,
      v_variant_id,
      v_snapshot,
      v_unit_price,
      v_qty
    );
  end loop;

  update orders set total = v_total where id = v_order_id;

  return v_order_id;
end;
$$;
