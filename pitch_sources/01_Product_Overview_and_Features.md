# Source 1: Product Overview & Feature Specification

## Platform Identity & Overview
The **Cafe Management & Contactless QR Ordering Platform** is an enterprise-grade, cloud-native web application designed to digitize dining experiences, streamline kitchen workflows, and empower cafe management with real-time operational control. 

Built using a modern architecture (**Next.js 16 App Router**, **React 19**, **Supabase PostgreSQL**, **Realtime WebSockets**, and **Razorpay Payment Gateway**), the platform eliminates the traditional friction points of dining in—such as waiting for menus, delayed order taking, and slow bill settlement.

---

## 1. Customer Ordering Experience (Mobile Browser / PWA)
* **Zero App Download Friction:** Customers simply scan a unique QR code placed on their table using their smartphone camera. The system loads instantly in their native mobile browser.
* **Table-Specific Context:** Each QR code encodes a secure table token (e.g. Table 4, Patio 2), automatically tying orders to the exact table without manual customer entry.
* **Visual Digital Menu:**
  * **Dynamic Categories:** Seamless horizontal tab navigation across categories (Coffee, Snacks, Desserts, Main Course, Beverages).
  * **Dietary & Popularity Badges:** Distinct Green/Red Veg & Non-Veg indicators, plus "Bestseller" tags to guide dining decisions.
  * **High-Res Imagery & Descriptions:** Rich item photos and clear item summaries.
* **Product Customizer & Modifiers (Add-on Engine):**
  * Modal interface allowing customers to pick sizes (e.g., Small, Medium, Large), extra toppings (e.g., Extra Espresso Shot, Oat Milk, Cheese), or required choices.
  * Real-time price calculation updates as options are toggled.
  * Special Instructions input field for allergy notes or custom preferences (e.g., "Less sugar", "Extra hot").
* **Cart & Frictionless Checkout:**
  * Floating persistent Cart Bar displaying item count and subtotal.
  * Quick customer detail input (Name & Phone Number for order tracking).
  * Transparent bill breakdown showing Subtotal, GST/Tax rate, and Total Amount.
* **Flexible Payment Gateway Integration:**
  * **Online / Instant UPI:** Integrated Razorpay checkout supporting GPay, PhonePe, Paytm, Cards, and Netbanking.
  * **Cash on Table:** Allows guests to place orders immediately and pay staff directly in cash.
* **Live Order Tracking Screen:**
  * Secure access token protection so guests can track their order status live from their phones.
  * Real-time status progression updates (`PENDING` $\rightarrow$ `CONFIRMED` $\rightarrow$ `PREPARING` $\rightarrow$ `READY` $\rightarrow$ `SERVED`).

---

## 2. Kitchen Display System (KDS - `/kitchen`)
* **Real-Time Live Order Stream:** Instant WebSocket notification when a new order is placed—no manual page refresh required.
* **Audio Alerts:** Chime/sound notification on incoming orders so kitchen staff never miss a new ticket during peak hours.
* **Ticket Card Details:**
  * Order Number, Table Number, and Customer Name/Phone.
  * Elapsed preparation time counter to monitor ticket resolution speed.
  * Clear list of ordered items, selected modifier add-ons, and customer special instructions highlighted in bold.
* **1-Tap Status Management:**
  * Action buttons to move orders cleanly through stages: `Confirm` $\rightarrow$ `Start Preparing` $\rightarrow$ `Mark Ready` $\rightarrow$ `Mark Served`.
  * Allows kitchen and floor staff to sync seamlessly without shouting orders across the room.

---

## 3. Admin & Operational Dashboard (`/admin`)
* **Live Dashboard Analytics:**
  * Real-time metrics: Today's Total Revenue, Total Order Count, Active Table Count, and Top Selling Items.
  * Quick status summary of active kitchen tickets.
* **Menu & Inventory Management (`/admin/menu`):**
  * **Instant Stock Toggle (86ing):** 1-click availability switch (`is_available`) to immediately hide or show sold-out items across all table QRs in real time.
  * **Category Builder:** Create, rename, reorder, or hide menu categories.
  * **Item Upsert & Image Upload:** Add menu items with custom prices, prep time estimates, veg/non-veg tags, bestseller flags, and image hosting.
  * **Modifier / Option Groups:** Define add-on groups (e.g., "Choose Milk Type", "Add Extra Toppings") with min/max selection rules and price adjustments.
* **Table & QR Code Manager (`/admin/tables`):**
  * Create and manage table configurations (Table numbers, section names).
  * Unique cryptographic `qr_token` generation per table.
  * **Print-Ready QR Sheet Generator (`/admin/tables/print`):** 1-click generation of beautifully formatted, printable table QR cards with cafe branding, ready to cut and display on tables.
* **Payment Audit & Reconciliation (`/admin/payments`):**
  * Comprehensive ledger of all payments across methods (`CASH`, `UPI`, `CARD`, `ONLINE`).
  * Filter by payment status (`PENDING`, `PAID`, `FAILED`, `REFUNDED`).
  * Manual payment verification button for cash/offline table settlements.
* **Staff & Role-Based Access Control (`/admin/staff`):**
  * Manage staff credentials with granular roles: `ADMIN`, `MANAGER`, `KITCHEN`, and `STAFF`.
* **Cafe Branding & Settings (`/admin/settings`):**
  * Configure Cafe Name, Logo URL, Address, Phone, Currency symbol (₹, $, etc.), Tax Name (GST/VAT), Tax percentage, and global ordering pause switch (`is_ordering_enabled`).

---

## 4. Technical Specifications & Security
* **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide React icons.
* **Backend & Database:** Supabase (PostgreSQL), Supabase Auth (SSR session management), Supabase Realtime subscriptions.
* **Payments:** Razorpay API integration with fallback/mock provider for offline/sandbox testing.
* **QR Generation:** Client & Server-side high-density QR code rendering (`qrcode` engine).
