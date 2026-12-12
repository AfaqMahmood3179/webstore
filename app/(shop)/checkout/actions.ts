'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { checkoutSchema, type CheckoutInput } from '@/lib/validators/order';
import { notifyOrderPlaced } from '@/lib/email/mailer';

export interface PlaceOrderResult {
  error?: string;
  orderId?: string;
}

export async function placeOrderAction(
  payload: CheckoutInput
): Promise<PlaceOrderResult> {
  const parsed = checkoutSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? 'Please check your shipping details.',
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Please sign in before placing an order.' };
  }

  // Payment method branch kept ready for adding local gateways later
  if (parsed.data.payment_method !== 'cod') {
    return { error: 'Unsupported payment method.' };
  }

  // Postgres function computes authoritative prices & total from DB, checks stock, and inserts order
  const { data: orderId, error } = await supabase.rpc('create_cod_order', {
    p_shipping_name: parsed.data.shipping_name,
    p_shipping_phone: parsed.data.shipping_phone,
    p_shipping_address: parsed.data.shipping_address,
    p_shipping_city: parsed.data.shipping_city,
    p_notes: parsed.data.notes || '',
    p_payment_method: parsed.data.payment_method,
    p_items: parsed.data.items,
  });

  if (error || !orderId) {
    return {
      error: error?.message ?? 'Could not place your order. Please try again.',
    };
  }

  revalidatePath('/account');
  revalidatePath('/admin');
  revalidatePath('/admin/orders');

  // Order is already persisted; send email confirmation/alert gracefully
  await notifyOrderPlaced({
    orderId: String(orderId),
    userId: user.id,
    shippingName: parsed.data.shipping_name,
    shippingCity: parsed.data.shipping_city,
  });

  return { orderId: String(orderId) };
}
