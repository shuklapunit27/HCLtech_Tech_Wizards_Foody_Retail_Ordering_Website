import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Product, ProductVariant, CartService, AuthService } from './services';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="card h-100 border-0 shadow-sm blinkit-card">
      <div class="position-absolute end-0 p-2 z-index-1">
        <span class="badge bg-warning text-dark">{{product.categoryId === 1 ? 'Bestseller' : 'Hot'}}</span>
      </div>
      <img [src]="product.imageUrl" class="card-img-top" alt="{{product.name}}" style="height: 180px; object-fit: cover; border-top-left-radius: 12px; border-top-right-radius: 12px;">
      <div class="card-body d-flex flex-column pt-3 px-3 pb-3">
        <h5 class="card-title fw-bold fs-6 mb-1 text-truncate">{{product.name}}</h5>
        <p class="text-muted small mt-0 mb-2" style="min-height: 38px; line-height: 1.3;">{{product.description}}</p>
        
        <div class="mt-auto pt-2">
          <select class="form-select form-select-sm mb-3 bg-light border-0 fw-semibold" (change)="onSizeChange($event)">
            <option *ngFor="let v of product.variants" [value]="v.id">{{v.size}} - ₹{{v.price.toFixed(2)}}</option>
          </select>

          <div class="d-flex justify-content-between align-items-center" *ngIf="user()?.role !== 'Admin'">
            <div>
               <span class="fs-5 fw-bold text-dark">₹{{selectedVariant.price.toFixed(2)}}</span>
            </div>
            
            <div *ngIf="qty === 0; else qtyCtrl">
              <button class="btn fw-bold px-4 rounded-3 text-primary border border-primary bg-white" (click)="onAdd()" [disabled]="selectedVariant.stockQuantity <= 0">
                {{ selectedVariant.stockQuantity > 0 ? 'ADD' : 'OUT' }}
              </button>
            </div>
            
            <ng-template #qtyCtrl>
              <div class="btn-group bg-white border border-primary rounded-3">
                <button class="btn btn-sm fw-bold text-primary px-3 fs-5 py-0" (click)="updateQty(-1)">-</button>
                <div class="px-2 fw-bold d-flex align-items-center text-primary" style="background-color: rgba(12, 131, 31, 0.05); min-width: 32px; justify-content: center;">{{qty}}</div>
                <button class="btn btn-sm fw-bold text-primary px-3 fs-5 py-0" (click)="updateQty(1)">+</button>
              </div>
            </ng-template>

          </div>
        </div>
      </div>
    </div>
  `
})
export class ProductCardComponent {
  @Input() product!: Product;
  @Output() add = new EventEmitter<{product: Product, variant: ProductVariant}>();
  cartService = inject(CartService);
  authService = inject(AuthService);

  selectedVariant!: ProductVariant;
  user = this.authService.currentUser;

  ngOnInit() {
    if (this.product && this.product.variants.length > 0) {
      this.selectedVariant = this.product.variants[0];
    }
  }

  get qty(): number {
    if (!this.selectedVariant) return 0;
    return this.cartService.getQuantity(this.selectedVariant.id);
  }

  updateQty(delta: number) {
     this.cartService.updateQuantity(this.selectedVariant.id, delta);
  }

  onSizeChange(event: any) {
    const id = parseInt(event.target.value, 10);
    const variant = this.product.variants.find(v => v.id === id);
    if (variant) this.selectedVariant = variant;
  }

  onAdd() {
    this.add.emit({ product: this.product, variant: this.selectedVariant });
  }
}
