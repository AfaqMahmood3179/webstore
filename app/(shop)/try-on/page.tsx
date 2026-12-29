import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { STORE_CONFIG, isSupabaseConfigured } from '@/lib/config';
import { getLocalProducts } from '@/lib/local-catalog';
import { isTryOnAllowedProduct } from '@/lib/tryon-calibration';
import type { ProductWithRelations } from '@/lib/supabase/types';
import { TryOnStudio } from '@/components/shop/TryOnStudio';
import type { SavedTryonPhotoView } from '@/app/(shop)/try-on/actions';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Virtual Photo Try-On',
  description:
    'Upload your photo and position leather jackets, apparel, or bags on top to preview the look.',
};

export default async function TryOnPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string }>;
}) {
  const params = await searchParams;
  const configured = isSupabaseConfigured();

  let products: ProductWithRelations[] = [];
  let savedPhotos: SavedTryonPhotoView[] = [];
  let canSaveToAccount = false;

  if (configured) {
    try {
      const supabase = await createClient();
      const [
        { data: productsData },
        {
          data: { user },
        },
      ] = await Promise.all([
        supabase
          .from('products')
          .select(
            `
            *,
            category:categories(*),
            images:product_images(*),
            variants:product_variants(*)
          `
          )
          .eq('is_active', true)
          .order('created_at', { ascending: false }),
        supabase.auth.getUser(),
      ]);

      products = (productsData ?? []) as ProductWithRelations[];

      if (user) {
        canSaveToAccount = true;
        const { data: photoRows } = await supabase
          .from('tryon_photos')
          .select('id, file_path, created_at')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(8);

        if (photoRows && photoRows.length > 0) {
          const withUrls = await Promise.all(
            photoRows.map(async (row) => {
              const { data: signed } = await supabase.storage
                .from(STORE_CONFIG.userUploadsBucket)
                .createSignedUrl(row.file_path, 3600);
              return {
                id: row.id,
                file_path: row.file_path,
                signedUrl: signed?.signedUrl ?? '',
                created_at: row.created_at,
              };
            })
          );
          savedPhotos = withUrls.filter((p) => p.signedUrl);
        }
      }
    } catch {
      products = await getLocalProducts();
    }
  } else {
    products = await getLocalProducts();
  }

  // Only jackets, caps, shirts, and hoodies are allowed in Try-On
  products = products.filter(isTryOnAllowedProduct);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">
        <span className="glass-pill inline-block px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand-tan">
          Spatial Try-On Studio
        </span>
        <h1 className="mt-2 font-serif text-3xl font-bold text-[#F7EBE0]">
          Live Apparel &amp; Jacket Try-On
        </h1>
        <p className="mt-1 text-sm text-[#C7BCB0]">
          Try on jackets, caps, shirts, and hoodies using your live camera or an uploaded photo.
        </p>
      </div>

      <TryOnStudio
        products={products}
        initialSlug={params.product}
        initialSavedPhotos={savedPhotos}
        canSaveToAccount={canSaveToAccount}
      />
    </div>
  );
}