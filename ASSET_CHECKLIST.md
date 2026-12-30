# Hide&Wear — 3D Clothing Rack & Showroom Asset Checklist

This document lists every visual asset used by the interactive 3D clothing rack, featured collections, and hero showcase, along with exact photography guidelines if you replace any asset with an in-house factory shoot.

## Ready Transparent PNG Cutouts (Photorealistic Studio Assets)

| Category / Silhouette | File Path | Status | Format |
| --- | --- | --- | --- |
| Leather Jackets (Moto) | `public/images/rack/moto-jacket.png` | Ready | Transparent PNG (cut out from `moto-jacket.jpg`) |
| Leather Jackets (Cafe Racer) | `public/images/rack/cafe-racer-jacket.png` | Ready | Transparent PNG (cut out from `cafe-racer-jacket.jpg`) |
| Leather Jackets (Bomber) | `public/images/rack/bomber-jacket.png` | Ready | Transparent PNG (cut out from `bomber-jacket.jpg`) |
| Leather Pants | `public/images/rack/leather-pants.png` | Ready | Transparent PNG (inner leg gap cleared) |
| Women's Leather Handbags | `public/images/rack/womens-handbag.png` | Ready | Transparent PNG (handle loop cleared) |
| Hoodies | `public/images/rack/hoodie.png` | Ready | Transparent PNG |
| Bags (Duffel / Weekender) | `public/images/rack/duffel-bag.png` | Ready | Transparent PNG (handle loop cleared) |
| Sports Uniforms | `public/images/rack/sports-uniform.png` | Ready | Transparent PNG |
| Leather Belts | `public/images/rack/leather-belt.png` | Ready | Transparent PNG (loop cleared) |

## Assets Recommended for Factory Studio Photography Upgrade

Image-generation quota hit capacity for these two items, so refined shaded vector illustrations are currently used instead of placeholder boxes. Replace them with transparent PNG photos when available:

| Category | Current Asset | Target File | Shoot Guidance |
| --- | --- | --- | --- |
| Leather Wallets | `public/images/rack/leather-wallet.svg` | `public/images/rack/leather-wallet.png` | Standing 3/4 view showing stitching and grain, solid `#FFFFFF` background, no props or drop shadow |
| Caps | `public/images/rack/cap.svg` | `public/images/rack/cap.png` | Structured 6-panel front-3/4 view, solid `#FFFFFF` background, no logos or props |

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
