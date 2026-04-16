import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService, CartService, ProductService } from './services';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="navbar navbar-expand-lg bg-white fixed-top shadow-sm border-bottom" style="height:70px;">
      <div class="container-fluid px-4">

        <!-- Logo: Admin → /admin, Customer → / -->
        <a class="navbar-brand fw-bold fs-3 text-decoration-none"
           [routerLink]="user()?.role === 'Admin' ? '/admin' : ''"
           style="color:#1a56db;">
          🍕 Foody
        </a>

        <!-- Search bar (hidden for Admin) -->
        <div class="d-flex mx-auto" style="width:40%; max-width:580px;"
             *ngIf="user()?.role !== 'Admin'">
          <div class="input-group bg-light rounded-3">
            <span class="input-group-text bg-transparent border-0">
              <i class="fa fa-search text-muted"></i>
            </span>
            <input type="text" class="form-control bg-transparent border-0 shadow-none"
                   placeholder="Search for pizza, cold drinks, breads..."
                   (input)="onSearch($event)">
          </div>
        </div>

        <!-- Admin title strip -->
        <span class="mx-auto fw-semibold text-muted" *ngIf="user()?.role === 'Admin'">
          <i class="fa fa-cog me-2"></i>Admin Panel
        </span>

        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navContent">
          <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse" id="navContent">
          <ul class="navbar-nav ms-auto align-items-center">

            <!-- Logged-in: user dropdown -->
            <li class="nav-item ms-3" *ngIf="user(); else loginTpl">
              <div class="dropdown">
                <button class="btn btn-outline-secondary dropdown-toggle border-0 fw-semibold"
                        type="button"
                        data-bs-toggle="dropdown"
                        aria-expanded="false">
                  <i class="fa fa-user-circle me-1"></i>{{user()?.email}}
                </button>
                <ul class="dropdown-menu dropdown-menu-end shadow-sm border-0">
                  <li *ngIf="user()?.role === 'Admin'">
                    <a class="dropdown-item fw-semibold" routerLink="/admin">
                      <i class="fa fa-cog me-2 text-muted"></i>Admin Dashboard
                    </a>
                  </li>
                  <li *ngIf="user()?.role === 'Customer'">
                    <a class="dropdown-item fw-semibold" routerLink="/order-history">
                      <i class="fa fa-history me-2 text-muted"></i>My Orders
                    </a>
                  </li>
                  <li><hr class="dropdown-divider my-1"></li>
                  <li>
                    <button class="dropdown-item text-danger fw-semibold" (click)="logout()">
                      <i class="fa fa-sign-out me-2"></i>Logout
                    </button>
                  </li>
                </ul>
              </div>
            </li>

            <!-- Not logged in -->
            <ng-template #loginTpl>
              <li class="nav-item ms-3">
                <a class="btn btn-outline-primary fw-bold rounded-3 px-3" routerLink="/login">Login</a>
              </li>
            </ng-template>

            <!-- Cart — Customers only -->
            <li class="nav-item ms-3" *ngIf="user()?.role !== 'Admin'">
              <a class="btn text-white fw-bold d-flex align-items-center rounded-3 px-3 py-2"
                 routerLink="/checkout"
                 style="background-color:#0c831f; border:none; min-width:110px;">
                <i class="fa fa-shopping-cart fs-5 me-2"></i>
                <div class="text-start lh-1">
                   <div *ngIf="itemCount() === 0">My Cart</div>
                   <div *ngIf="itemCount() > 0">{{itemCount()}} items</div>
                   <div *ngIf="itemCount() > 0" class="small fw-semibold">₹{{cartTotal().toFixed(2)}}</div>
                </div>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  `
})
export class NavbarComponent {
  auth = inject(AuthService);
  cart = inject(CartService);
  router = inject(Router);
  productService = inject(ProductService);

  user = this.auth.currentUser;
  itemCount = this.cart.itemCount;
  cartTotal = this.cart.cartTotal;

  onSearch(event: any) {
    this.productService.setSearchQuery(event.target.value);
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
