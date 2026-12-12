import type { createClient } from '@/lib/supabase/server';

type ServerSupabase = Awaited<ReturnType<typeof createClient>>;

export async function logAdminActivity({
  supabase,
  actorId,
  action,
  entityType,
  entityId,
  metadata = {},
}: {
  supabase: ServerSupabase;
  actorId: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}) {
  try {
    await supabase.from('admin_activity_logs').insert({
      actor_id: actorId,
      action,
      entity_type: entityType,
      entity_id: entityId ?? null,
      metadata,
    });
  } catch {
    // Audit logging should never crash a validated primary operation, though failures stay silent here
  }
}
