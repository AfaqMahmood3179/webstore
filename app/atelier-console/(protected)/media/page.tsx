import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth/admin';
import type { MediaAsset } from '@/lib/supabase/types';
import { MediaLibraryClient } from '@/components/admin/MediaLibraryClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin — Media Library',
};

export default async function AdminMediaPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from('media_assets')
    .select('*')
    .order('created_at', { ascending: false });

  const assets = (data ?? []) as MediaAsset[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-brand-espresso sm:text-3xl">
          Media Library
        </h1>
        <p className="text-xs text-neutral-500">
          Upload banners, lookbook images, and CMS assets.
        </p>
      </div>

      <MediaLibraryClient assets={assets} />
    </div>
  );
}
