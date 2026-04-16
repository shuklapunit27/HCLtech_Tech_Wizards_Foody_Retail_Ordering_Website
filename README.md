# 🍕 Foody — Blinkit-Style Food Delivery MVP

A full-stack food delivery web application built with **Angular 18** (Frontend) and **.NET 8 Web API** (Backend), using **MySQL** as the database. Inspired by Blinkit's clean UX — white background, Blinkit Green (`#0c831f`) primary actions, and real-time product browsing.

---

## 🚀 Quick Start

### Prerequisites
- [.NET 8 SDK](https://dotnet.microsoft.com/download)
- [Node.js 20+](https://nodejs.org/) + npm
- [MySQL 8](https://dev.mysql.com/downloads/) running on `localhost:3306`
- [Angular CLI](https://angular.io/cli) (`npm i -g @angular/cli`)

### 1. Start the Backend API
```bash
cd Foody.API
dotnet ef database update     # applies migrations & seeds data
dotnet run                    # listens on http://localhost:5142
```

### 2. Start the Frontend
```bash
cd Foody.UI
npm install
npm start                     # serves on http://localhost:4200
```

---

## 📸 User Interface Showcase

Experience the clean, high-contrast Blinkit-inspired UX.

| 🔐 Login & Role Selection | 🛒 Customer Catalog (Signals Search) |
|:---:|:---:|
| <img src="Screenshots/one.png" width="400"> | <img src="Screenshots/two.png" width="400"> |
| *Secure JWT Authentication* | *Real-time category filtering & search* |

| 📦 Product Details & Variants | 💳 Responsive Checkout Flow |
|:---:|:---:|
| <img src="Screenshots/three.png" width="400"> | <img src="Screenshots/four.png" width="400"> |
| *Standard/Medium size pricing toggle* | *Address validation & order summary* |

| 🛠️ Admin Inventory Dashboard |
|:---:|
| <img src="Screenshots/five.png" width="600"> |
| *Full CRUD operations for Catalog management* |

---

### Default Credentials
| Role     | Email                    | Password    |
|----------|--------------------------|-------------|
| Admin    | admin@foody.com          | admin123    |
| Customer | customer@foody.com       | customer123 |

---

## 🏗️ Project Architecture

```
Hackathon/
├── Foody.API/          ← .NET 8 REST API (Backend)
└── Foody.UI/           ← Angular 18 SPA (Frontend)
```

### High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────┐
│                Angular SPA (Port 4200)               │
│  ┌──────────┐  ┌────────────┐  ┌─────────────────┐  │
│  │  /login  │  │  / (catalog)│  │  /admin          │  │
│  └──────────┘  └────────────┘  └─────────────────┘  │
│                      │ HTTP (JWT Bearer)              │
└──────────────────────┼──────────────────────────────┘
                       ▼
┌─────────────────────────────────────────────────────┐
│             .NET 8 Web API (Port 5142)               │
│  AuthController │ ProductsController │ OrdersController │
└──────────────────────┬──────────────────────────────┘
                       │ EF Core (Pomelo)
                       ▼
┌─────────────────────────────────────────────────────┐
│              MySQL Database (FoodyDb)                │
│  Users │ Categories │ Products │ Variants │ Orders  │
└─────────────────────────────────────────────────────┘
```

---

## 🔧 Backend — `Foody.API`

### Folder Structure

```
Foody.API/
├── Controllers/
│   ├── AuthController.cs         ← Login & Register endpoints
│   ├── ProductsController.cs     ← CRUD for Products (Admin-gated)
│   └── OrdersController.cs       ← Place order & order history (Customer-gated)
│
├── Models/
│   └── Models.cs                 ← All domain entity classes
│
├── Data/
│   └── ApplicationDbContext.cs   ← EF Core DbContext + seed data
│
├── Migrations/                   ← EF Core generated migration files
│
├── Program.cs                    ← App bootstrap, DI, CORS, JWT, EF setup
├── appsettings.json              ← DB connection string & JWT config
└── Foody.API.csproj
```

### Key Files & Responsibilities

#### `Models/Models.cs` — Domain Entities

| Entity          | Purpose |
|-----------------|---------|
| `User`          | Stores email, password (plain for MVP), and `Role` (`Admin` / `Customer`) |
| `Category`      | Product grouping — Pizza, Cold Drinks, Breads |
| `Product`       | Name, description, image URL (Unsplash CDN), belongs to a `Category` |
| `ProductVariant`| Size variant (Small/Medium/Standard), price, and `StockQuantity` |
| `Order`         | Placed by a User with a delivery address and status |
| `OrderItem`     | Line item in an order — links `ProductVariant` + quantity + snapshot price |

#### `Controllers/AuthController.cs`

| Endpoint                 | Method | Auth | Description |
|--------------------------|--------|------|-------------|
| `/api/auth/login`        | POST   | None | Validates credentials, returns JWT with `Role` claim |
| `/api/auth/register`     | POST   | None | Creates a new `Customer` account |

JWT payload includes: `sub` (user id), `email`, `role` — used by Angular and API guards alike.

#### `Controllers/ProductsController.cs`

| Endpoint                 | Method | Auth          | Description |
|--------------------------|--------|---------------|-------------|
| `/api/products`          | GET    | None          | Returns all categories with nested products & variants |
| `/api/products`          | POST   | Admin only    | Creates a product with a `Standard` variant |
| `/api/products/{id}`     | PUT    | Admin only    | Updates an existing product |
| `/api/products/{id}`     | DELETE | Admin only    | Removes a product from the catalog |

The POST endpoint accepts a `ProductDto` (flat DTO) and auto-creates a `ProductVariant` with `Size = "Standard"`.

#### `Controllers/OrdersController.cs`

| Endpoint                     | Method | Auth          | Description |
|------------------------------|--------|---------------|-------------|
| `/api/orders/place`          | POST   | Customer only | Places an order with atomic stock decrement |
| `/api/orders/history`        | GET    | Customer only | Returns the logged-in user's past orders |

**Atomic Inventory Logic:** `PlaceOrder` uses a raw SQL transaction to check and decrement `StockQuantity` in a single operation — preventing race conditions when multiple users order simultaneously.

#### `Data/ApplicationDbContext.cs` — Database Seeding

On first migration, the database is seeded with:
- **3 Categories:** Pizza, Cold Drinks, Breads
- **20 Products** with Unsplash image URLs
- **40 ProductVariants** (Small + Medium per product, with realistic ₹ pricing)
- **2 Seed Users:** admin@foody.com and customer@foody.com

#### `Program.cs` — App Configuration

- **CORS:** Allows `http://localhost:4200`
- **Authentication:** JWT Bearer with `RoleClaimType` properly mapped
- **EF Core:** Pomelo MySQL driver with `ReferenceHandler.IgnoreCycles` to prevent circular JSON
- **Swagger:** Available in Development at `/swagger`

---

## 🎨 Frontend — `Foody.UI`

### Folder Structure

```
Foody.UI/src/app/
│
├── core/                          ← Shared singleton services & layout components
│   ├── services.ts                ← All Angular services (Auth, Product, Cart, Order)
│   ├── navbar.component.ts        ← Top navigation bar (role-aware)
│   └── sidebar.component.ts       ← Category filter sidebar (catalog-only)
│
├── features/
│   ├── auth/
│   │   ├── auth.component.ts      ← Login & Register form
│   │   └── auth.guard.ts          ← Redirects unauthenticated users to /login
│   │
│   ├── admin/
│   │   ├── admin.component.ts     ← Catalog Dashboard (CRUD table + Add modal)
│   │   └── admin.guard.ts         ← adminGuard + customerOnlyGuard
│   │
│   └── customer/
│       ├── catalog.component.ts   ← Product grid with real-time search/filter
│       ├── product-card.component.ts ← Individual card with ADD / [−|qty|+] toggle
│       ├── checkout.component.ts  ← Cart summary + address modal + order placement
│       └── history.component.ts   ← Past orders with Reorder functionality
│
├── app.component.ts               ← Root shell — conditional navbar & sidebar
├── app.routes.ts                  ← Route definitions with guards applied
└── app.config.ts                  ← Angular providers (HttpClient, Router)
```

### Core Services (`core/services.ts`)

#### `AuthService`
- Stores the logged-in user in an Angular **Signal** (`currentUser`)
- Persists JWT token and user object to `localStorage`
- `setSession(user, token)` — called after login
- `logout()` — clears localStorage and resets the signal

#### `ProductService`
- `getCategories()` — GET `/api/products`, returns categories with nested products
- `addProduct()`, `updateProduct()`, `deleteProduct()` — Admin CRUD, all include `Authorization: Bearer <token>` header
- **`categoryFilter$`** (BehaviorSubject) — shared filter state for the sidebar ↔ catalog
- **`searchQuery$`** (BehaviorSubject) — search string from navbar input ↔ catalog filter

#### `CartService`
- State managed entirely with Angular **Signals** — no server calls needed
- `cartItems` signal → `cartTotal` and `itemCount` are computed signals
- `addToCart()`, `updateQuantity()`, `getQuantity()`, `clear()`
- Stock-check built into `addToCart` — cannot exceed `StockQuantity`

#### `OrderService`
- `placeOrder(address, items)` — POST to `/api/orders/place` with JWT header
- `getHistory()` — GET `/api/orders/history` with JWT header

---

## 🔐 Role-Based Access Control

### Route Guards

| Guard              | File                          | Behaviour |
|--------------------|-------------------------------|-----------|
| `authGuard`        | `features/auth/auth.guard.ts` | Blocks unauthenticated users → redirects to `/login` |
| `adminGuard`       | `features/admin/admin.guard.ts` | Blocks non-Admins from `/admin` → redirects to `/` |
| `customerOnlyGuard`| `features/admin/admin.guard.ts` | Blocks Admins from `/checkout` → redirects to `/admin` |

### UI-Level Separation

| UI Element             | Admin | Customer |
|------------------------|-------|----------|
| Sidebar (categories)   | ❌ Hidden | ✅ Visible on catalog |
| Cart button (navbar)   | ❌ Hidden | ✅ Visible |
| ADD / qty buttons      | ❌ Hidden | ✅ Visible |
| Admin Dashboard link   | ✅ In dropdown | ❌ Hidden |
| My Orders link         | ❌ Hidden | ✅ In dropdown |
| Logo links to          | `/admin` | `/` (catalog) |

---

## 🗺️ Application Flow

### Customer Flow
```
/login
  └─→ Enters credentials (Role: Customer) → POST /api/auth/login
       └─→ JWT stored in localStorage
            └─→ / (Catalog page)
                 ├─→ Browse products by category (sidebar filter)
                 ├─→ Search products in real-time (navbar search)
                 ├─→ Click ADD → qty toggle [−|1|+] appears
                 ├─→ Green Cart button shows item count + ₹ total
                 └─→ /checkout
                      ├─→ Review cart, adjust quantities
                      ├─→ "Proceed to Pay" → Address modal
                      ├─→ Confirm → POST /api/orders/place (atomic stock decrement)
                      └─→ /order-history (shows placed orders + Reorder button)
```

### Admin Flow
```
/login
  └─→ Enters credentials (Role: Admin) → POST /api/auth/login
       └─→ /admin (Catalog Dashboard)
            ├─→ View all categories & products in a table
            ├─→ See variants with ₹ price and stock levels
            ├─→ "Add Product" button → Modal form
            │    ├─→ Fill Name, Description, Image URL, Category, Price
            │    └─→ Save → POST /api/products (creates product + Standard variant)
            └─→ "Delete" button → DELETE /api/products/{id} → table refreshes
```

---

## 🎨 UI/UX Design System

| Token             | Value       | Usage |
|-------------------|-------------|-------|
| Blinkit Green     | `#0c831f`   | Primary buttons, ADD buttons, cart, qty controls |
| Foody Blue        | `#1a56db`   | Logo |
| Orange/Warning    | `#fd7e14`   | Bestseller/Hot badges |
| White             | `#ffffff`   | All page backgrounds, navbar |
| Card shadow       | `shadow-sm` | All cards + modals |
| Font              | Inter (Google Fonts) | All text |

**Product Cards:** Image → Title → Description → Size dropdown → ₹ Price + ADD button  
**ADD → Toggle:** First click adds item to cart and morphs to `[− qty +]` control  
**Cart Button:** Persistent in navbar, shows item count + live ₹ total  

---

## ⚙️ Configuration

### Backend — `appsettings.json`
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost; Port=3306; Database=FoodyDb; Uid=root; Pwd=Punit@123; CharSet=utf8mb4;"
  },
  "Jwt": {
    "Key": "ThisIsASecretKeyForJwtAuthenticationInFoodyApp2026",
    "Issuer": "FoodyAPI",
    "Audience": "FoodyUI"
  }
}
```

### Frontend — API Base URL
All service calls point to `http://localhost:5142` — defined directly in `core/services.ts`.

---

## 📦 Key Dependencies

### Backend (NuGet)
| Package | Purpose |
|---------|---------|
| `Pomelo.EntityFrameworkCore.MySql` | MySQL EF Core driver |
| `Microsoft.EntityFrameworkCore.Tools` | Migration tooling |
| `Microsoft.AspNetCore.Authentication.JwtBearer` | JWT auth middleware |

### Frontend (npm)
| Package | Purpose |
|---------|---------|
| `@angular/core` v18+ | Standalone components, Signals |
| `bootstrap` v5 | CSS grid, modals, dropdowns |
| `bootstrap.bundle.min.js` | Popper.js + Bootstrap JS (dropdowns) |
| `font-awesome` | Icons |

---

## 🗄️ Database Schema (ERD Summary)

```
Users ──────────────────────────────────── Orders
  id, email, passwordHash, role, address     id, userId, orderDate, totalAmount,
                                             deliveryAddress, status
Categories ─────── Products ─────────────────── OrderItems
  id, name          id, name, description,     id, orderId, productVariantId,
                    imageUrl, categoryId        quantity, price
                        │
                    ProductVariants
                    id, productId, size,
                    price, stockQuantity
```

---

## 🧪 Testing the API

Swagger UI is available at:  
```
http://localhost:5142/swagger
```

Or use the included `Foody.API.http` file in VS Code with the REST Client extension.
