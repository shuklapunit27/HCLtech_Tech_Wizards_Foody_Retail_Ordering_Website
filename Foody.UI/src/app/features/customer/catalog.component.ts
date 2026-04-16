import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService, CartService, Category, ProductVariant, Product } from '../../core/services';
import { ProductCardComponent } from './product-card.component';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, ProductCardComponent],
  template: `
    <div class="container-fluid py-4 px-4">
      <div *ngIf="categories.length === 0" class="text-center py-5 text-muted">
        <i class="fa fa-search fa-3x mb-3" style="opacity:0.2;"></i>
        <h5 class="fw-semibold">No products match your search.</h5>
        <p class="small">Try a different keyword or browse a category.</p>
      </div>
      <div *ngFor="let cat of categories" class="mb-5">
        <h3 class="mb-4 fw-bold border-bottom pb-2">{{cat.name}}</h3>
        <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          <div class="col" *ngFor="let prod of cat.products">
            <app-product-card [product]="prod" (add)="onAdd($event)"></app-product-card>
          </div>
        </div>
      </div>
    </div>
  `
})
export class CatalogComponent {
  allCategories: Category[] = [];
  categories: Category[] = [];

  categoryId: number | null = null;
  searchQuery = '';

  constructor(private api: ProductService, private cart: CartService) {}

  ngOnInit() {
    this.api.getCategories().subscribe(res => {
      this.allCategories = res;
      this.filterItems();
    });
    this.api.categoryFilter$.subscribe(id => {
      this.categoryId = id;
      this.filterItems();
    });
    this.api.searchQuery$.subscribe(q => {
      this.searchQuery = q.toLowerCase();
      this.filterItems();
    });
  }

  filterItems() {
    if (!this.allCategories.length) return;
    this.categories = this.allCategories.map(c => ({
      ...c,
      products: c.products.filter(p =>
        (!this.categoryId || c.id === this.categoryId) &&
        (!this.searchQuery ||
          p.name.toLowerCase().includes(this.searchQuery) ||
          p.description.toLowerCase().includes(this.searchQuery))
      )
    })).filter(c => c.products.length > 0);
  }

  onAdd(event: { product: Product; variant: ProductVariant }) {
    this.cart.addToCart(event.product, event.variant);
  }
}
