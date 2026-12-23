# Product and banner photos

The catalog contains 90 products with distinct, real product photos hosted by their retailers. Product image URLs and their source records are maintained in `data/product-image-sources.json`, including replacements for retailer links that stopped responding or blocked image requests.

Each product also has its own local SVG fallback in `public/images/products/` so the catalog remains usable when a retailer blocks hotlinking or the visitor is offline. Retailer-hosted photos require an internet connection and are subject to the host's availability and usage terms.

The animated home and product-page banner rotates through soccer, running, and gym photography from Unsplash. The carousel pauses while hovered or keyboard-focused and respects the browser's reduced-motion setting. The local hero illustration remains available at `public/images/home-hero.svg` as a local artwork asset.

To regenerate the catalog data and local fallbacks after editing product records, run `node scripts/expand-catalog.js`.
