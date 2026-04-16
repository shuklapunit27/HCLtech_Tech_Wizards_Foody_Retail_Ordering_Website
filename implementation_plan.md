# Foody Web App MVP Implementation Plan

This implementation plan outlines the creation of "Foody", a full-stack MVP application using .NET 8 Web API, Angular (Standalone + Signals), and MySQL, featuring a Blinkit-style UI with Bootstrap 5.

## User Review Required

> [!IMPORTANT]
> - Ensure you have MySQL running locally on port 3306 with the root/admin password set to `Punit@123`, or we will need to adjust the connection string.
> - The DB will be named `FoodyDb` per your instructions.
> - I will use the `Pomelo.EntityFrameworkCore.MySql` provider for .NET EF Core to connect to MySQL natively.

## 1. Database & Architecture (MySQL + .NET 8 Web API)

We will create a structured schema to support products and size variants (Small/Medium).

**Proposed Entities (EF Core):**
- **User**: Id, Name, Email, PasswordHash, Role (Admin/Customer), Address
- **Category**: Id, Name (Seed: Pizza, Cold Drinks, Breads)
- **Product**: Id, Name, Description, CategoryId, ImageUrl (Unsplash URLs)
- **ProductVariant**: Id, ProductId, Size (Small/Medium), Price, StockQuantity
- **Order**: Id, UserId, OrderDate, TotalAmount, DeliveryAddress, Status
- **OrderItem**: Id, OrderId, ProductVariantId, Quantity, Price

> [!TIP]
> **Atomic Inventory Decrement:** 
> When an order is placed, instead of pulling data and saving it back (which can cause race conditions), we'll implement an atomic update approach using raw SQL or optimistic concurrency in EF Core (e.g., `UPDATE ProductVariants SET StockQuantity = StockQuantity - {qty} WHERE Id = {id} AND StockQuantity >= {qty}`).

**Backend Services:**
- `AuthController`: Simple JWT Authentication for role-based access.
- `ProductsController`: Fetch grouped catalog data.
- `OrdersController`: Handles transactions, checkout, and fetching history for reorders.

## 2. Frontend Application (Angular 18+ with Signals)
*Note: The latest Angular major version is mostly aligned with standalone patterns. We will use the latest available modern Angular CLI.*

**Architecture:**
- **Standalone Components:** All components will be `standalone: true`.
- **State Management:** Angular Signals for `CartState` (reactively updating totals and items).

**Key Components:**
- `NavbarComponent`: Navigation and cart summary.
- `AuthComponent`: Login/Signup.
- `CatalogComponent`: Main page showing categories and products.
- `ProductCardComponent`: Blinkit-style card with hover effects, variant size dropdown/toggles, and price display.
- `CheckoutComponent`: Cart review, address selection, and "Place Order" action.
- `OrderHistoryComponent`: Displays past orders with a prominent "Reorder" feature.

## 3. UI/UX Strategy & Branding

- **Bootstrap 5 & FontAwesome**: Included via package or CDN.
- **Theme Variables (CSS)**:
  - Primary (`--bs-primary`): **Orange** (for primary buttons, branding)
  - Success (`--bs-success`): **Green** (for "Place Order", "In-Stock" badges, Success toasts)
  - Background: **White** clean spacing.
- **Blinkit-style Interactions**:
  - CSS transforms for cards: `transition: all 0.2s ease-in-out;` on hover `transform: translateY(-4px); box-shadow: 0 .5rem 1rem rgba(0,0,0,.15);`
  - Clean Add-To-Cart toggles (e.g., `[ - | 1 | + ]`).

## 4. Execution Phases

### Phase 1: Backend Setup
- Initialize `.NET 8 Web API` project (`Foody.API`) inside `d:\Hackathon`.
- Setup EF Core with MySQL.
- Define Models and initial DB Migration + Seed Data (Unsplash URLs).
- Implement Controllers and JWT Auth.

### Phase 2: Frontend Setup
- Initialize Angular application (`Foody.UI`) inside `d:\Hackathon`.
- Integrate Bootstrap 5 and FontAwesome.
- Define global CSS theme overrides (Orange/Green/White).
- Create API HTTP Interceptor for JWT.

### Phase 3: Feature Implementation
- Build Auth views and services.
- Build Product Catalog and Shopping Cart (using Signals).
- Implement Checkout Flow with atomic DB stock deduction.
- Implement Order history and Reorder logic.

### Phase 4: Integration & Polish
- End-to-end testing of authentication, inventory reduction, and reorder flows.
- Polish animations and responsive design.

## Open Questions

- What should be the default mock user credentials for testing? (E.g., `admin@foody.com` / `user@foody.com` -> `Password123!`)
- Should the "Reorder" feature attempt to add items immediately to the cart, or bypass the cart straight to the checkout page? 

## Verification Plan

### Automated/Manual Verification
1. Log into DB and verify `FoodyDb` is created successfully.
2. Register and login via API / UI; check if JWT is received.
3. Open UI, verify the Blinkit-style hover animations and theme colors (Orange/Green).
4. Order products, and check that stock deducts successfully and atomically.
5. Hit the "Reorder" button and verify the flow.
