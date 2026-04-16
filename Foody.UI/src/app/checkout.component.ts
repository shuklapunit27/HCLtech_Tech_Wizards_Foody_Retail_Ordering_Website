import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService, OrderService, AuthService } from './services';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-4">
      <h2 class="fw-bold mb-4">Checkout</h2>
      
      <div *ngIf="cart.cartItems().length === 0" class="text-center py-5">
         <i class="fa fa-shopping-basket fa-4x text-muted border p-4 rounded-circle mb-3"></i>
         <h4>Your cart is empty</h4>
         <button class="btn btn-outline-primary fw-bold mt-3" (click)="router.navigate(['/'])">BROWSE MENU</button>
      </div>

      <div class="row" *ngIf="cart.cartItems().length > 0">
         <div class="col-md-7">
             <div class="card border-0 shadow-sm mb-3" *ngFor="let item of cart.cartItems()">
                <div class="card-body d-flex justify-content-between align-items-center">
                   <div class="d-flex align-items-center">
                     <img [src]="item.product.imageUrl" class="rounded me-3 border" style="width: 60px; height: 60px; object-fit: cover;">
                     <div>
                        <div class="fw-bold">{{item.product.name}}</div>
                        <div class="small text-muted">{{item.variant.size}}</div>
                     </div>
                   </div>
                   <div class="d-flex align-items-center gap-4">
                     <span class="fw-bold fs-5">₹{{(item.variant.price * item.quantity).toFixed(2)}}</span>
                     <div class="btn-group bg-light border rounded-3 border-primary shadow-sm" style="width: 100px;">
                        <button class="btn btn-sm fw-bold fs-5 text-primary" (click)="cart.updateQuantity(item.variant.id, -1)">-</button>
                        <div class="px-3 fw-bold d-flex align-items-center text-primary" style="background-color: rgba(12, 131, 31, 0.05)">{{item.quantity}}</div>
                        <button class="btn btn-sm fw-bold fs-5 text-primary" (click)="cart.updateQuantity(item.variant.id, 1)">+</button>
                     </div>
                   </div>
                </div>
             </div>
         </div>
         <div class="col-md-5">
             <div class="card border-0 shadow-sm bg-light">
                 <div class="card-body px-4 py-4">
                    <h5 class="fw-bold border-bottom pb-3">Bill Details</h5>
                    <div class="d-flex justify-content-between mb-2 mt-3">
                       <span class="text-muted">Item Total</span>
                       <span class="fw-semibold">₹{{cart.cartTotal().toFixed(2)}}</span>
                    </div>
                    <div class="d-flex justify-content-between mb-3 border-bottom pb-3">
                       <span class="text-muted">Delivery Fee</span>
                       <span class="text-success fw-bold">FREE</span>
                    </div>
                    <div class="d-flex justify-content-between mb-4 fs-4 fw-bold">
                       <span>To Pay</span>
                       <span>₹{{cart.cartTotal().toFixed(2)}}</span>
                    </div>
                    
                    <div class="d-grid">
                      <button class="btn btn-success py-3 fw-bold fs-5 rounded-3 border-0" style="background-color: #0c831f;" (click)="showAddressModal=true">
                         Proceed to Pay
                      </button>
                    </div>
                 </div>
             </div>
         </div>
      </div>

      <!-- Address Modal Backdrop -->
      <div class="position-fixed top-0 start-0 w-100 h-100 bg-dark" 
           style="z-index: 1040; opacity: 0.5;"
           *ngIf="showAddressModal">
      </div>
      
      <!-- Address Modal -->
      <div class="modal fade show d-block" tabindex="-1" style="z-index: 1050" *ngIf="showAddressModal">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content border-0 shadow">
            <div class="modal-header border-bottom-0 pb-0">
              <h5 class="modal-title fw-bold fs-4">Delivery Details</h5>
              <button type="button" class="btn-close shadow-none" (click)="showAddressModal=false"></button>
            </div>
            <div class="modal-body py-4">
               <label class="form-label text-muted fw-bold small text-uppercase mb-2">Confirm Your Address</label>
               <input type="text" class="form-control form-control-lg bg-light border-0 shadow-sm" [(ngModel)]="address" placeholder="e.g. Home - 123 Main Street" required>
            </div>
            <div class="modal-footer border-top-0 pt-0">
              <button type="button" class="btn btn-light fw-bold" (click)="showAddressModal=false">Cancel</button>
              <button type="button" class="btn btn-primary fw-bold text-white px-4" (click)="placeOrder()" [disabled]="!address.trim() || isProcessing">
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

  address = 'Home - 123 Main Street';
  showAddressModal = false;
  isProcessing = false;

  constructor() {
    setTimeout(() => {
       if (this.auth.currentUser()?.address) this.address = this.auth.currentUser()!.address || '';
    });
  }

  placeOrder() {
    if (!this.auth.currentUser()) {
      alert("Please login first.");
      this.router.navigate(['/auth']);
      return;
    }
    
    if (this.auth.currentUser()?.role === 'Admin') {
      alert("Admins are not allowed to place orders.");
      return;
    }

    this.isProcessing = true;
    const items = this.cart.cartItems().map(i => ({ productVariantId: i.variant.id, quantity: i.quantity }));
    
    this.api.placeOrder(this.address, items).subscribe({
      next: () => {
        this.cart.clear();
        this.showAddressModal = false;
        this.isProcessing = false;
        alert('Your order was successfully placed!');
        this.router.navigate(['/history']);
      },
      error: (err) => {
        this.isProcessing = false;
        alert(err.error || 'Failed to place order.');
      }
    });
  }
}
