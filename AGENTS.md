# Koble_Cust_Test

## Cursor Cloud specific instructions

### What this repo is

This is a small customer/sandbox repo. The `main` branch is a stub (only `README.md`).
The runnable artifact is a **static, client-side UI wireframe** for an EBMS "Delivery Map"
dialog located under `delivery-map/` (`index.html`, `styles.css`, `app.js`). It was
introduced on the branch `cursor/erp-delivery-map-wireframe-406f`; if `delivery-map/` is
not present on your branch, that branch is where it lives.

### Dependencies / build

There is **no package manager, build step, lint config, or test suite** — it is plain
HTML/CSS/vanilla JS. The only runtime requirement is Python 3 (preinstalled) to serve the
files, or any static file server. The startup update script is intentionally a no-op.

### Running the wireframe (dev)

From the directory that contains `delivery-map/`:

```bash
cd delivery-map
python3 -m http.server 8080
```

Then open `http://localhost:8080/index.html`. Edit the HTML/CSS/JS and refresh — there is
no hot reload.

### Notes

- The map is a CSS/mock placeholder, not the real Google Maps API. IBM Plex fonts load
  from the Google Fonts CDN and fall back to system fonts when offline.
- Data is hardcoded in `delivery-map/app.js` (4 sample sales orders); there is no backend,
  database, or auth.
- Core interaction to sanity-check: clicking an order row or a map pin updates the
  "Order Detail" panel; the "Kind Bros" order intentionally shows an unmapped-address
  warning.
