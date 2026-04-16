import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService, Category } from './services';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white border-end h-100 py-3 flex-shrink-0" style="width:220px;">
      <h6 class="px-4 text-muted fw-bold text-uppercase small mb-3 ls-wide">
        <i class="fa fa-th-large me-2"></i>Categories
      </h6>
      <ul class="nav flex-column">
        <li class="nav-item mb-1" *ngFor="let cat of categories">
          <a class="nav-link fw-semibold px-4 py-2 d-flex align-items-center"
             style="cursor:pointer; transition:all 0.15s;"
             [class.bg-light]="cat.id === selectedId"
             [style.color]="cat.id === selectedId ? '#0c831f' : '#333'"
             [style.border-left]="cat.id === selectedId ? '3px solid #0c831f' : '3px solid transparent'"
             (click)="selectCategory(cat.id)">
            <i class="fa fa-chevron-right small me-2"
               [style.color]="cat.id === selectedId ? '#0c831f' : '#aaa'"></i>
            {{cat.name}}
          </a>
        </li>
      </ul>
      <div class="px-4 mt-4 pt-3 border-top" *ngIf="selectedId">
        <button class="btn btn-sm btn-outline-secondary w-100" (click)="clearFilter()">
          <i class="fa fa-times me-1"></i>Clear Filter
        </button>
      </div>
    </div>
  `
})
export class SidebarComponent {
  productService = inject(ProductService);
  categories: Category[] = [];
  selectedId: number | null = null;
  private destroy$ = new Subject<void>();

  ngOnInit() {
    this.productService.getCategories().pipe(takeUntil(this.destroy$)).subscribe(res => {
      this.categories = res;
    });
    this.productService.categoryFilter$.pipe(takeUntil(this.destroy$)).subscribe(id => {
      this.selectedId = id;
    });
  }

  selectCategory(id: number) {
    this.productService.setCategoryFilter(this.selectedId === id ? null : id);
  }

  clearFilter() {
    this.productService.setCategoryFilter(null);
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
