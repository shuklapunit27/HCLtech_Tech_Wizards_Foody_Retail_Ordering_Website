import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService, Category } from './services';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white border-end h-100 py-3" style="width: 250px;">
      <h6 class="px-4 text-muted fw-bold text-uppercase small mb-3">Categories</h6>
      <ul class="nav flex-column">
        <li class="nav-item mb-1" *ngFor="let cat of categories">
          <a class="nav-link text-dark fw-semibold px-4 py-2" style="cursor: pointer;"
             [class.bg-light]="cat.id === selectedId"
             [class.text-primary]="cat.id === selectedId"
             (click)="selectCategory(cat.id)">
            <i class="fa fa-chevron-right small me-2" [class.text-primary]="cat.id === selectedId"></i>
            {{cat.name}}
          </a>
        </li>
      </ul>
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

    // Subscribe to filter changes to sync UI state
    this.productService.categoryFilter$.pipe(takeUntil(this.destroy$)).subscribe(id => {
      this.selectedId = id;
    });
  }

  selectCategory(id: number) {
    if (this.selectedId === id) {
      this.productService.setCategoryFilter(null);
    } else {
      this.productService.setCategoryFilter(id);
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
