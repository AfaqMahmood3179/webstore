'use server';

import { revalidatePath } from 'next/cache';
import { assertAdminAction } from '@/lib/auth/admin';
import { orderStatusSchema } from '@/lib/validators/order';

export interface OrderStatusState {
  error?: string;
  success?: string;
}

export async function updateOrderStatusAction(
  _prevState: OrderStatusState,
  formData: FormData
): Promise<OrderStatusState> {
  const auth = await assertAdminAction();
  if ('error' in auth) return { error: auth.error };

  const parsed = orderStatusSchema.safeParse({
    orderId: String(formData.get('orderId') ?? ''),
    status: String(formData.get('status') ?? ''),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid order status.' };
  }

  const { error } = await auth.supabase
    .from('orders')
    .update({ status: parsed.data.status })
    .eq('id', parsed.data.orderId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/admin');
  revalidatePath('/admin/orders');
  revalidatePath(`/admin/orders/${parsed.data.orderId}`);
  revalidatePath('/account');
  revalidatePath(`/account/orders/${parsed.data.orderId}`);

  return { success: `Status updated to ${parsed.data.status}.` };
}
