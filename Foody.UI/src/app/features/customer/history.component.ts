import { Component } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { OrderService, CartService, Order } from '../../core/services';

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [CommonModule],
  providers: [DatePipe],
  template: `
    <div class="container py-5">
      <h2 class="mb-4 fw-bold">My Orders</h2>

      <div *ngIf="orders.length === 0" class="text-center text-muted mt-5 py-5">
         <i class="fa fa-history fa-4x mb-3" style="opacity:0.2;"></i>
         <h5 class="fw-semibold">No past orders found</h5>
         <p class="small">Once you place an order, it will appear here.</p>
      </div>

      <div class="row">
         <div class="col-md-8 mx-auto">
            <div class="card mb-4 border-0 shadow-sm" *ngFor="let order of orders">
               <div class="card-header bg-white d-flex justify-content-between align-items-center py-3">
                  <div>
                    <span class="badge bg-primary me-2">{{order.status}}</span>
                    <span class="fw-bold text-muted">Order #{{order.id}}</span>
                  </div>
                  <span class="text-muted small">{{ order.orderDate | date:'d MMM y, h:mm a' }}</span>
               </div>
               <div class="card-body px-4">
                  <div class="d-flex justify-content-between mb-2" *ngFor="let item of order.items">
                     <span class="fw-semibold">
                       {{item.quantity}}× {{item.productVariant.product?.name}}
                       <span class="text-muted fw-normal">({{item.productVariant.size}})</span>
                     </span>
                     <span class="text-muted">₹{{(item.price * item.quantity).toFixed(2)}}</span>
                  </div>
                  <hr class="my-2">
                  <div class="d-flex justify-content-between fw-bold">
                     <span>Total</span>
                     <span class="text-primary">₹{{order.totalAmount.toFixed(2)}}</span>
                  </div>
               </div>
               <div class="card-footer bg-white text-end pb-3 border-top-0">
                  <button class="btn btn-outline-primary fw-bold px-4 rounded-3" (click)="reorder(order)">
                     <i class="fa fa-refresh me-2"></i>Reorder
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
    this.cart.clear();
    order.items.forEach(i => {
      if (i.productVariant.product) {
        for (let n = 0; n < i.quantity; n++) {
          this.cart.addToCart(i.productVariant.product, i.productVariant);
        }
      }
    });
    this.router.navigate(['/checkout']);
  }
}
