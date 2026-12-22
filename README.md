# Northwind Goods — General Store Catalogue with Admin Panel

A responsive general-store catalogue with search, filtering, sorting, a cart, checkout with order references, and a built-in admin panel for managing products, photos and orders. Built with HTML, CSS and vanilla JavaScript — zero external dependencies.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![GitHub Pages](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-222222?style=flat&logo=github&logoColor=white)

![Northwind Goods catalogue screenshot](screenshot.png)

## Overview

Northwind Goods is a fictional general store selling home, kitchen, fitness and tech goods, priced in Egyptian pounds (EGP). It was built to show how far a single static page can go: the customer side behaves like a small e-commerce front end (browse, search, filter, sort, product details, cart, checkout, order history), while the staff side is a working admin panel in the same page — add, edit and delete products, upload product photos from the device, watch stock levels, and mark orders as fulfilled.

Everything runs in the browser. There is no backend, no account system and no payment processing; the catalogue, cart and orders persist in `localStorage`, so the demo works from `file://`, any static host, or GitHub Pages, and survives page reloads. It is aimed at developers studying front-end state management, and at small shops that want to prototype a catalogue-and-admin workflow before investing in a real platform.

## Features

### Customer catalogue

- 12 seeded products across four categories — Home, Kitchen, Fitness and Tech — each with a description, EGP price, stock level and star rating
- Illustrated product visuals drawn as inline SVG on gradient cards (no hotlinked images, nothing to break offline)
- Live search across product name, description and category
- Category filtering via both a dropdown and quick-filter chips, kept in sync
- Sorting by featured order, price (low→high / high→low), name A–Z, or top rated
- Stock badges: "In stock", "Only N left" for low stock, and "Out of stock" with the buy button disabled
- Product detail modal with a larger visual, full description, rating, stock and a quantity picker capped at available stock
- Empty state with a one-click "Clear filters" recovery

### Cart and checkout

- Slide-in cart drawer with per-item thumbnails, quantity steppers, remove buttons and line totals
- Quantity is always capped at available stock, with a toast explaining when the cap is hit
- Subtotal, delivery fee (EGP 60, free at EGP 1,500+) and grand total recalculated on every change
- Checkout form (name, phone, delivery address, payment method) with inline validation
- Order confirmation modal showing a generated reference (e.g. `NW-8F3K2A`), total and payment method
- Placing an order decrements product stock and clears the cart
- "My orders" view listing every order with reference, date, items, delivery, total and status
- Cart and orders persist across reloads; cart entries for products an admin deleted are cleaned up automatically

### Admin panel

- PIN login (demo PIN `1234`, hinted on the login card) with the session kept in `sessionStorage`
- Dashboard stats: product count, low/out-of-stock count, pending orders and total order value
- Add new products (name, description, price, category, stock, rating) — they appear in the customer catalogue instantly
- Edit any existing product in place, with cancel-edit support
- Delete products with a confirmation prompt; deleted items are also removed from the cart
- Upload/change a product image from the device (FileReader → data URL stored in `localStorage`) or paste an image URL, with a live preview and a remove-image option
- View all customer orders with contact details and mark them fulfilled; the customer's order list reflects the new status
- One-click reset back to the default 12-product catalogue (orders are kept)

## Live demo

**https://bgp0.github.io/shop-catalog-admin/**

Admin demo PIN: `1234`

## Tech stack and how it was built

- **HTML5** — semantic landmarks (`header`, `nav`, `main`, `footer`), labelled form controls, dialogs with `role="dialog"` and `aria-modal`
- **CSS3** — custom properties for an earthy amber/olive/clay palette, CSS grid catalogue, sticky header, slide-in drawer, modal backdrops, and breakpoints at 900px and 560px; `prefers-reduced-motion` is respected
- **Vanilla JavaScript (ES5-style, no build step)** — one `js/main.js` file, no frameworks, no libraries, no network calls

### Architecture

The page is a single-page app with three views (Shop, My orders, Admin) toggled by the header nav, plus three overlays: the cart drawer, the product detail modal and the order confirmation modal. Rendering is string-template based: `renderCatalogue()`, `renderCart()`, `renderOrders()` and `renderAdmin()` rebuild their section from state whenever it changes, and a single delegated click listener per container handles buttons inside re-rendered lists. All user-entered text is HTML-escaped before insertion.

### State and localStorage schema

| Key | Contents |
| --- | --- |
| `northwind_products_v1` | Array of products: `{ id, name, description, price, category, stock, rating, icon, hue, image }` (`image` is `null`, an `https://` URL, or a `data:` URL from an upload) |
| `northwind_cart_v1` | Object map of `productId → quantity` |
| `northwind_orders_v1` | Array of orders, newest first: `{ ref, date, customer { name, phone, address }, payment, lines [{ id, name, price, quantity }], subtotal, delivery, total, status }` |
| `northwind_admin_v1` (sessionStorage) | `"1"` while an admin session is active in this tab |

On first load the catalogue is seeded from a built-in array of 12 fictional products; after that, `localStorage` is the source of truth, so admin edits, stock changes from orders, and resets all persist.

### Admin authentication note

The PIN check is **demo-only and client-side**: the PIN (`1234`) is visible in the source and hinted on the login card, and anyone can bypass it. It exists to demonstrate the admin workflow, not to protect data. A production version would move authentication, product writes and order fulfilment behind a real backend with server-side authorization.

### Image upload flow

Choosing a file in the admin form reads it with `FileReader.readAsDataURL()`, shows a preview immediately, and stores the resulting data URL on the product when saved — so uploaded photos persist in `localStorage` and render in the catalogue, cart, detail modal and admin list with no server involved. Because browser storage is limited (typically ~5 MB), the UI warns about large files and the save path reports when storage is full; small images (under ~500 KB) are recommended. Pasting an `http(s)` image URL is supported as an alternative. Products without an image fall back to an inline SVG illustration on a per-product gradient.

### Responsive and accessibility

- Catalogue grid collapses from multi-column to a single column on phones; the admin layout stacks form-over-list; the cart drawer is full-width on small screens
- Skip-to-catalogue link, visible focus rings, `aria-live` result count and toast, labelled icon buttons, Escape closes overlays, focus moves into dialogs on open
- Star ratings include a numeric "4.7 / 5" label so the meaning is not carried by glyphs alone

### Design decisions

- **Zero dependencies** so the project runs anywhere, including offline from `file://` — fonts are system serif/sans stacks and icons are hand-drawn inline SVG
- **Earthy amber palette** (amber, olive, clay on warm cream) to give the fictional store a distinct identity from typical blue e-commerce templates
- **Stock as a first-class concept**: badges, quantity caps, checkout decrementing stock, and a low-stock stat in admin all read from the same field, which keeps the demo internally consistent
- **Instant reflection**: every admin mutation re-renders the catalogue immediately, demonstrating the feedback loop a real CMS provides

## Project structure

```
shop-catalog-admin/
├── index.html        # Page structure: shop, orders, admin, cart drawer, modals
├── css/
│   └── style.css     # Earthy amber theme, grid catalogue, drawer, admin layout
├── js/
│   └── main.js       # Seed data, state, rendering, cart/checkout, admin CRUD
├── screenshot.png    # Catalogue screenshot (1400×900)
└── README.md
```

## Getting started

No build step or server is required.

1. Clone or download this repository.
2. Open `index.html` directly in a browser, **or** serve the folder with any static server, e.g. `npx serve .` or `python3 -m http.server`.
3. Browse the catalogue — state is saved in your browser automatically.

To start over with a clean demo, use the admin panel's "Reset to default catalogue" button, or clear the site's `localStorage`.

## Usage guide

### As a customer

1. Search, filter by category, or sort the catalogue.
2. Click **Details** for the full product view and quantity picker, or **Add to cart** directly from a card.
3. Open the **Cart** (top right) to adjust quantities — delivery is EGP 60, free from EGP 1,500.
4. Fill in the checkout form and place the order; note the reference in the confirmation.
5. Track the order any time under **My orders**; its status changes when staff fulfil it.

### As an admin

1. Click **Admin** and enter the demo PIN: **`1234`**.
2. Use the form to add a product, or **Edit**/**Delete** from the catalogue list. Upload a photo from your device or paste an image URL; without one, an illustrated card is generated.
3. Save — the customer catalogue updates immediately; switch to **Shop** to see it.
4. Scroll to **Orders** to see customer details and **Mark fulfilled**.
5. **Reset to default catalogue** restores the original 12 products (orders are preserved). **Log out** ends the admin session.

## Roadmap

- Real backend with authenticated admin accounts, server-side product/order storage and payment integration
- Image resizing/compression on upload before storing, plus drag-and-drop reordering of products
- Discount codes, per-category delivery rules and order email/SMS notifications
- Product variants (size/colour), wishlists and customer accounts
- Pagination or virtualised rendering for very large catalogues
- Arabic (RTL) localisation toggle

## License

MIT — free to use, copy and adapt.

> **Demo disclaimer:** Northwind Goods is a fictional store. All products, prices, ratings, customers and orders are sample data created for demonstration; nothing is really sold, charged or shipped, and all data stays in your own browser's local storage.
