import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Product, ProductVariant, CartService, AuthService } from '../../core/services';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="card h-100 border-0 shadow-sm blinkit-card">
      <div class="position-relative">
        <span class="badge bg-warning text-dark position-absolute top-0 end-0 m-2" style="z-index:1;">
          {{product.categoryId === 1 ? 'Bestseller' : 'Hot'}}
        </span>
        <img [src]="product.imageUrl" class="card-img-top" alt="{{product.name}}"
             style="height:180px; object-fit:cover; border-radius:12px 12px 0 0;"
             onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'">
      </div>
      <div class="card-body d-flex flex-column pt-3 px-3 pb-3">
        <h5 class="card-title fw-bold fs-6 mb-1 text-truncate">{{product.name}}</h5>
        <p class="text-muted small mt-0 mb-3" style="min-height:36px; line-height:1.3;">
          {{product.description}}
        </p>

        <div class="mt-auto">
          <select class="form-select form-select-sm mb-3 bg-light border-0 fw-semibold"
                  (change)="onSizeChange($event)">
            <option *ngFor="let v of product.variants" [value]="v.id">
              {{v.size}} — ₹{{v.price.toFixed(2)}}
            </option>
          </select>

          <!-- Customer only: show price + ADD / qty toggle -->
          <div class="d-flex justify-content-between align-items-center"
               *ngIf="user()?.role !== 'Admin'">
            <span class="fs-5 fw-bold text-dark">₹{{selectedVariant?.price?.toFixed(2)}}</span>

            <div *ngIf="qty === 0; else qtyCtrl">
              <button class="btn fw-bold px-4 rounded-3 border border-primary bg-white"
                      style="color:#0c831f;"
                      (click)="onAdd()"
                      [disabled]="!selectedVariant || selectedVariant.stockQuantity <= 0">
                {{ isInStock ? 'ADD' : 'OUT' }}
              </button>
            </div>

            <ng-template #qtyCtrl>
              <div class="btn-group bg-white border border-primary rounded-3">
                <button class="btn btn-sm fw-bold px-3 fs-5 py-0"
                        style="color:#0c831f;" (click)="updateQty(-1)">−</button>
                <div class="px-2 fw-bold d-flex align-items-center"
                     style="color:#0c831f; background:rgba(12,131,31,0.06); min-width:32px; justify-content:center;">
                  {{qty}}
                </div>
                <button class="btn btn-sm fw-bold px-3 fs-5 py-0"
                        style="color:#0c831f;" (click)="updateQty(1)">+</button>
              </div>
            </ng-template>
          </div>

          <!-- Admin: just show price, no cart -->
          <div *ngIf="user()?.role === 'Admin'" class="text-muted small">
            <i class="fa fa-lock me-1"></i>Admin view — cart disabled
          </div>
        </div>
      </div>
    </div>
  `
})
export class ProductCardComponent {
  @Input() product!: Product;
  @Output() add = new EventEmitter<{ product: Product; variant: ProductVariant }>();

  cartService = inject(CartService);
  authService = inject(AuthService);
  user = this.authService.currentUser;
  selectedVariant!: ProductVariant;

  ngOnInit() {
    if (this.product?.variants?.length > 0) {
      this.selectedVariant = this.product.variants[0];
    }
  }

  get isInStock(): boolean {
    return !!this.selectedVariant && this.selectedVariant.stockQuantity > 0;
  }

  get qty(): number {
    return this.selectedVariant ? this.cartService.getQuantity(this.selectedVariant.id) : 0;
  }

  updateQty(delta: number) {
    this.cartService.updateQuantity(this.selectedVariant.id, delta);
  }

  onSizeChange(event: any) {
    const id = parseInt(event.target.value, 10);
    const v = this.product.variants.find(v => v.id === id);
    if (v) this.selectedVariant = v;
  }

  onAdd() {
    this.add.emit({ product: this.product, variant: this.selectedVariant });
  }
}
