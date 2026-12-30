# Hide&Wear — 3D Clothing Rack & Showroom Asset Checklist

This document lists every visual asset used by the interactive 3D clothing rack, featured collections, and hero showcase, along with exact photography guidelines if you replace any asset with an in-house factory shoot.

## Ready Transparent PNG Cutouts (Photorealistic Studio Assets)

| Category / Silhouette | File Path | Status | Format |
| --- | --- | --- | --- |
| Leather Jackets (Moto) | `public/images/rack/moto-jacket.png` | Ready | Transparent PNG (Rack & Hero) |
| Leather Jackets (Suede & Leather Racer) | `public/images/rack/suede-racer-jacket.png` | Ready | Transparent PNG (Hero & Sample Library) |
| Leather Jackets (Croc-Embossed Shearling Bomber) | `public/images/rack/shearling-croc-bomber.png` | Ready | Transparent PNG (Hero & Sample Library) |
| Leather Jackets (Cafe Racer) | `public/images/rack/cafe-racer-jacket.png` | Ready | Transparent PNG (Sample Library) |
| Leather Jackets (Bomber) | `public/images/rack/bomber-jacket.png` | Ready | Transparent PNG (Sample Library) |
| Leather Pants | `public/images/rack/leather-pants.png` | Ready | Transparent PNG (inner leg gap cleared) |
| Women's Leather Handbags | `public/images/rack/womens-handbag.png` | Ready | Transparent PNG (handle loop cleared) |
| Hoodies | `public/images/rack/hoodie.png` | Ready | Transparent PNG |
| Bags (Duffel / Weekender — Black & Saddle) | `public/images/rack/duffel-bag.png` | Ready | Transparent PNG (Rack & Sample Library) |
| Bags (Duffel / Weekender — Cognac) | `public/images/rack/cognac-duffel-bag.png` | Ready | Transparent PNG (Sample Library) |
| Sports Uniforms | `public/images/rack/sports-uniform.png` | Ready | Transparent PNG |
| Leather Wallets | `public/images/rack/leather-wallet.png` | Ready | Transparent PNG (minor neutral edge shadow can be trimmed further if needed) |
| Leather Belts (Hanging Rack) | `public/images/rack/leather-belt-hanging.png` | Ready | Transparent PNG generated vertically via `scripts/make-hanging-belt.mjs` |
| Leather Belts (Source Texture / Coiled) | `public/images/rack/leather-belt.png` | Ready | Transparent PNG (source grain for hanging belt) |

## Dark Studio Craftsmanship & Sample Media (`public/images/samples/`)

Owner-provided sample photos and studio cutouts are indexed in `lib/sample-media.ts` and selectable from `/atelier-console` (both on product creation and in the product image manager):

- `public/images/samples/brown-leather-jacket-dark.jpg` — used in the homepage craftsmanship gallery
- `public/images/samples/paneled-moto-jacket-dark.jpg` — used in the homepage craftsmanship gallery
- `public/images/samples/womens-black-handbag.jpg` — available in Sample Library
- `public/images/samples/matte-black-cap.png` — available in Sample Library (dark background with printed text, not used on the rack)
- Source originals retained: `suede-leather-racer.jpg`, `croc-shearling-bomber.jpg`, `cognac-duffel-bag.jpg`, `brown-leather-wallet.png`

## Assets Recommended for Factory Studio Photography Upgrade

| Category | Current Asset | Target File | Shoot Guidance |
| --- | --- | --- | --- |
| Caps | `public/images/rack/cap.svg` | `public/images/rack/cap.png` | Clean unbranded structured 6-panel front-3/4 view, solid `#FFFFFF` background, no logos or props |

## Converting New Studio Photos to Transparent PNG Cutouts

Run the included `sharp`-based cutout tool from the project root:

```bash
node scripts/make-cutouts.mjs --single path/to/photo.jpg public/images/rack/output.png true 32
```

- 4th argument (`true` / `false`): enable enclosed white-hole clearing for items with handle loops or leg gaps (pants, bags, belts).
- 5th argument: color tolerance (`28`–`40` works well for uniform `#FFFFFF` or `#F1F5F9` studio sweeps).

## Photography Specifications for Best 3D Rack Results

- **Lighting:** Soft directional key light from upper-left to match the showroom spotlight.
- **Viewpoint:** Straight-on ghost-mannequin front view (jackets, pants, hoodies, jerseys) so garments align naturally on the hanger bar.
- **Margin:** Keep generous blank margin on all 4 sides so edges are never clipped.
- **Recommended Size:** `900px–1400px` wide PNG with alpha transparency (`compressionLevel: 9`).
- **Additional Recommended Shots (Optional Future Enhancements):** Back-view and macro leather-grain close-up photos for each jacket/bag style to enable multi-angle inspection inside the showroom modal.
