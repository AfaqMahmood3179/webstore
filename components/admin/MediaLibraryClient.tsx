'use client';

import { useActionState, useState } from 'react';
import { Check, Copy, Trash2, Upload } from 'lucide-react';
import {
  deleteMediaAssetAction,
  uploadMediaAssetAction,
  type MediaActionState,
} from '@/app/atelier-console/(protected)/media/actions';
import type { MediaAsset } from '@/lib/supabase/types';

const initialState: MediaActionState = {};

export function MediaLibraryClient({ assets }: { assets: MediaAsset[] }) {
  const [state, uploadAction, pending] = useActionState(
    uploadMediaAssetAction,
    initialState
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function copyUrl(id: string, url: string) {
    await navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  return (
    <div className="space-y-6">
      <form
        action={uploadAction}
        className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-4"
      >
        <h2 className="font-serif text-lg font-bold text-brand-espresso">
          Upload Media Assets
        </h2>
        {state.error && (
          <p className="rounded bg-red-50 px-3 py-2 text-xs text-red-700">
            {state.error}
          </p>
        )}
        {state.success && (
          <p className="rounded bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
            {state.success}
          </p>
        )}

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-xs font-medium text-neutral-600">
              Folder
            </label>
            <input
              type="text"
              name="folder"
              defaultValue="cms"
              className="mt-1 w-40 rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-medium text-neutral-600">
              Image Files (JPG, PNG, WebP, SVG)
            </label>
            <input
              type="file"
              name="files"
              multiple
              required
              accept="image/jpeg,image/png,image/webp,image/svg+xml"
              className="mt-1 block w-full text-xs text-neutral-600 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-sand file:px-3 file:py-2 file:font-semibold"
            />
          </div>
          <button
            type="submit"
            disabled={pending}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-espresso px-4 py-2 text-xs font-semibold text-white hover:bg-brand-cognac disabled:opacity-60"
          >
            <Upload className="h-3.5 w-3.5" />
            {pending ? 'Uploading...' : 'Upload'}
          </button>
        </div>
      </form>

      {assets.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 bg-white p-8 text-center text-sm text-neutral-500">
          No media assets uploaded yet.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {assets.map((asset) => (
            <div
              key={asset.id}
              className="overflow-hidden rounded-2xl border border-neutral-200 bg-white"
            >
              <div className="aspect-square bg-neutral-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset.public_url}
                  alt={asset.file_name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-3 space-y-2">
                <p className="truncate text-xs font-semibold text-brand-espresso">
                  {asset.file_name}
                </p>
                <p className="text-[11px] text-neutral-400">
                  {asset.folder} &middot;{' '}
                  {asset.size_bytes
                    ? `${Math.round(asset.size_bytes / 1024)} KB`
                    : ''}
                </p>
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => copyUrl(asset.id, asset.public_url)}
                    className="inline-flex items-center gap-1 rounded border border-neutral-300 px-2 py-1 text-[11px] font-semibold hover:bg-neutral-50"
                  >
                    {copiedId === asset.id ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy URL
                      </>
                    )}
                  </button>
                  <form action={deleteMediaAssetAction}>
                    <input type="hidden" name="id" value={asset.id} />
                    <button
                      type="submit"
                      aria-label="Delete media asset"
                      className="rounded p-1 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </form>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
