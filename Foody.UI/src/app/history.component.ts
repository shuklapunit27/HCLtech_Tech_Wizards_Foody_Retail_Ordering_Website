import { Component } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { OrderService, CartService, Order } from './services';

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [CommonModule],
  providers: [DatePipe],
  template: `
    <div class="container py-5">
      <h2 class="mb-4 fw-bold">Order History</h2>
      
      <div *ngIf="orders.length === 0" class="text-center text-muted mt-5">
         <i class="fa fa-history fa-4x mb-3 text-light"></i>
         <h4>No past orders found</h4>
      </div>
      
      <div class="row">
         <div class="col-md-8 mx-auto">
            <div class="card mb-4 border-0 shadow-sm" *ngFor="let order of orders">
               <div class="card-header bg-white d-flex justify-content-between align-items-center py-3 border-bottom-0">
                  <div>
                    <span class="badge bg-success me-2">{{order.status}}</span>
                    <span class="fw-bold text-muted">Order #{{order.id}}</span>
                  </div>
                  <div class="fw-semibold text-muted small">
                    {{ order.orderDate | date:'medium' }}
                  </div>
               </div>
               <div class="card-body bg-light mx-3 mb-3 rounded border">
                  <div class="d-flex justify-content-between mb-2" *ngFor="let item of order.items">
                     <span>{{item.quantity}}x {{item.productVariant.product?.name}} ({{item.productVariant.size}})</span>
                     <span class="text-muted">₹{{(item.price * item.quantity).toFixed(2)}}</span>
                  </div>
                  <hr>
                  <div class="d-flex justify-content-between fw-bold">
                     <span>Total Amount</span>
                     <span>₹{{order.totalAmount.toFixed(2)}}</span>
                  </div>
               </div>
               <div class="card-footer bg-white text-end border-top-0 pb-3">
                  <button class="btn btn-outline-primary fw-bold px-4 blinkit-card" (click)="reorder(order)">
                     <i class="fa fa-refresh me-2"></i> Reorder
                  </button>
               </div>
            </div>
         </div>
      </div>
    </div>
  `
})
export class HistoryComponent {
  orders: Order[] = [];

  constructor(private api: OrderService, private cart: CartService, private router: Router) {}

  ngOnInit() {
    this.api.getHistory().subscribe(res => this.orders = res);
  }

  reorder(order: Order) {
    // Clear cart and push items
    this.cart.clear();
    order.items.forEach(i => {
       const product = i.productVariant.product;
       const variant = i.productVariant;
       if (product) {
         for(let count=0; count < i.quantity; count++){
            this.cart.addToCart(product, variant);
         }
       }
    });
    this.router.navigate(['/checkout']);
  }
}
