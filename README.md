# Koble_Cust_Test

## Delivery Map wireframe

Interactive desktop wireframe for the EBMS **Delivery Map — Orders Selected** dialog.

### Open locally

Open `delivery-map/index.html` in a browser, or serve the folder:

```bash
cd delivery-map
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

### Layout

- **Left (35%)**: Order List table + Order Detail panel with line items
- **Right (65%)**: Google Maps–style placeholder with labeled pins, selected blue marker, and multi-order badge

Click list rows or map pins to inspect orders. Kind Bros shows an address-warning tooltip and has no map pin.
