import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService, OrderService, AuthService } from '../../core/services';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-4">
      <h2 class="fw-bold mb-4">Checkout</h2>

      <div *ngIf="cart.cartItems().length === 0" class="text-center py-5">
         <i class="fa fa-shopping-basket fa-4x text-muted mb-3" style="opacity:0.3;"></i>
         <h5 class="fw-semibold">Your cart is empty</h5>
         <button class="btn btn-primary fw-bold mt-3 px-4 rounded-3" (click)="router.navigate(['/'])">
           Browse Menu
         </button>
      </div>

      <div class="row g-4" *ngIf="cart.cartItems().length > 0">
         <div class="col-md-7">
             <div class="card border-0 shadow-sm mb-3" *ngFor="let item of cart.cartItems()">
                <div class="card-body d-flex justify-content-between align-items-center">
                   <div class="d-flex align-items-center">
                     <img [src]="item.product.imageUrl" class="rounded me-3 border"
                          style="width:60px; height:60px; object-fit:cover;">
                     <div>
                        <div class="fw-bold">{{item.product.name}}</div>
                        <div class="small text-muted">{{item.variant.size}}</div>
                     </div>
                   </div>
                   <div class="d-flex align-items-center gap-3">
                     <span class="fw-bold fs-5">₹{{(item.variant.price * item.quantity).toFixed(2)}}</span>
                     <div class="btn-group border rounded-3 border-primary" style="width:100px;">
                        <button class="btn btn-sm fw-bold fs-5" style="color:#0c831f;"
                                (click)="cart.updateQuantity(item.variant.id, -1)">−</button>
                        <div class="px-2 fw-bold d-flex align-items-center"
                             style="color:#0c831f; background:rgba(12,131,31,0.06);">{{item.quantity}}</div>
                        <button class="btn btn-sm fw-bold fs-5" style="color:#0c831f;"
                                (click)="cart.updateQuantity(item.variant.id, 1)">+</button>
                     </div>
                   </div>
                </div>
             </div>
         </div>

         <div class="col-md-5">
             <div class="card border-0 shadow-sm">
                 <div class="card-body px-4 py-4">
                    <h5 class="fw-bold border-bottom pb-3">Bill Details</h5>
                    <div class="d-flex justify-content-between mb-2 mt-3">
                       <span class="text-muted">Item Total</span>
                       <span class="fw-semibold">₹{{cart.cartTotal().toFixed(2)}}</span>
                    </div>
                    <div class="d-flex justify-content-between mb-3 border-bottom pb-3">
                       <span class="text-muted">Delivery Fee</span>
                       <span class="fw-bold text-primary">FREE</span>
                    </div>
                    <div class="d-flex justify-content-between mb-4 fs-5 fw-bold">
                       <span>To Pay</span>
                       <span>₹{{cart.cartTotal().toFixed(2)}}</span>
                    </div>
                    <div class="d-grid">
                      <button class="btn btn-primary py-3 fw-bold fs-5 rounded-3"
                              (click)="showAddressModal=true">
                         Proceed to Pay →
                      </button>
                    </div>
                 </div>
             </div>
         </div>
      </div>

      <!-- Backdrop -->
      <div class="position-fixed top-0 start-0 w-100 h-100 bg-dark"
           style="z-index:1040; opacity:0.5;" *ngIf="showAddressModal"></div>

      <!-- Address Modal -->
      <div class="modal fade show d-block" tabindex="-1" style="z-index:1050" *ngIf="showAddressModal">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content border-0 shadow">
            <div class="modal-header">
              <h5 class="modal-title fw-bold">Delivery Address</h5>
              <button type="button" class="btn-close" (click)="showAddressModal=false"></button>
            </div>
            <div class="modal-body py-3">
               <label class="form-label fw-semibold small text-uppercase text-muted">Confirm Address</label>
               <input type="text" class="form-control form-control-lg bg-light border-0 shadow-sm"
                      [(ngModel)]="address"
                      placeholder="e.g. Home — 123 Main Street, Mumbai" required>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-light fw-semibold" (click)="showAddressModal=false">Cancel</button>
              <button type="button" class="btn btn-primary fw-bold px-4"
                      (click)="placeOrder()" [disabled]="!address.trim() || isProcessing">
                 {{ isProcessing ? 'Processing...' : 'Confirm Order' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class CheckoutComponent {
  cart = inject(CartService);
  api = inject(OrderService);
  auth = inject(AuthService);
  router = inject(Router);

  address = 'Home — 123 Main Street';
  showAddressModal = false;
  isProcessing = false;

  placeOrder() {
    if (!this.auth.currentUser()) {
      this.router.navigate(['/login']);
      return;
    }

    this.isProcessing = true;
    const items = this.cart.cartItems().map(i => ({
      productVariantId: i.variant.id,
      quantity: i.quantity
    }));

    this.api.placeOrder(this.address, items).subscribe({
      next: () => {
        this.cart.clear();
        this.showAddressModal = false;
        this.isProcessing = false;
        alert('🎉 Order placed successfully!');
        this.router.navigate(['/order-history']);
      },
      error: (err) => {
        this.isProcessing = false;
        alert(err?.error || 'Failed to place order. Please try again.');
      }
    });
  }
}
