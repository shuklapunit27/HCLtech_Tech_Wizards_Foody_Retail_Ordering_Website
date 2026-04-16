import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService, Category } from '../../core/services';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container-fluid py-4 px-4">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h2 class="fw-bold mb-0">Catalog Dashboard</h2>
        <button class="btn btn-primary fw-bold px-4 rounded-3" (click)="showAddModal=true">
          <i class="fa fa-plus me-2"></i> Add Product
        </button>
      </div>

      <div class="card border-0 shadow-sm mb-4" *ngFor="let cat of allCategories">
         <div class="card-header bg-white py-3 border-bottom">
             <h5 class="mb-0 fw-bold">{{cat.name}}
               <span class="badge bg-light text-muted ms-2 fw-normal fs-6">{{cat.products.length}} items</span>
             </h5>
         </div>
         <div class="card-body p-0">
            <table class="table table-hover mb-0">
               <thead class="table-light">
                  <tr>
                     <th class="ps-4" style="width:50px;">ID</th>
                     <th style="width:70px;">Image</th>
                     <th>Name / Description</th>
                     <th>Variants</th>
                     <th class="text-end pe-4" style="width:120px;">Actions</th>
                  </tr>
               </thead>
               <tbody>
                  <tr *ngFor="let p of cat.products">
                     <td class="ps-4 align-middle fw-bold text-muted small">#{{p.id}}</td>
                     <td class="align-middle">
                        <img [src]="p.imageUrl" [alt]="p.name" class="rounded border"
                             style="width:48px; height:48px; object-fit:cover;">
                     </td>
                     <td class="align-middle">
                        <div class="fw-semibold">{{p.name}}</div>
                        <div class="small text-muted text-truncate" style="max-width:220px;">{{p.description}}</div>
                     </td>
                     <td class="align-middle">
                        <span class="badge bg-light text-dark border me-1" *ngFor="let v of p.variants">
                           {{v.size}}: ₹{{v.price.toFixed(2)}} ({{v.stockQuantity}} left)
                        </span>
                     </td>
                     <td class="text-end align-middle pe-4">
                        <button class="btn btn-sm btn-primary rounded-3" (click)="deleteProduct(p.id)">
                          <i class="fa fa-trash me-1"></i>Delete
                        </button>
                     </td>
                  </tr>
               </tbody>
            </table>
         </div>
      </div>

      <!-- Backdrop -->
      <div class="position-fixed top-0 start-0 w-100 h-100 bg-dark"
           style="z-index:1040; opacity:0.5;" *ngIf="showAddModal"></div>

      <!-- Add Product Modal -->
      <div class="modal fade show d-block" tabindex="-1" style="z-index:1050" *ngIf="showAddModal">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content border-0 shadow-lg">
            <div class="modal-header">
              <h5 class="modal-title fw-bold">Add New Product</h5>
              <button type="button" class="btn-close" (click)="showAddModal=false"></button>
            </div>
            <div class="modal-body">
               <div class="mb-3">
                  <label class="form-label fw-semibold small text-uppercase text-muted">Product Name</label>
                  <input type="text" class="form-control bg-light border-0"
                         [(ngModel)]="newProd.name" placeholder="E.g. Cheese Pizza" required>
               </div>
               <div class="mb-3">
                  <label class="form-label fw-semibold small text-uppercase text-muted">Description</label>
                  <input type="text" class="form-control bg-light border-0"
                         [(ngModel)]="newProd.description" placeholder="Short description" required>
               </div>
               <div class="mb-3">
                  <label class="form-label fw-semibold small text-uppercase text-muted">Image URL</label>
                  <input type="text" class="form-control bg-light border-0"
                         [(ngModel)]="newProd.imageUrl" placeholder="https://images.unsplash.com/..." required>
               </div>
               <div class="row g-3">
                 <div class="col-6">
                    <label class="form-label fw-semibold small text-uppercase text-muted">Category</label>
                    <select class="form-select bg-light border-0" [(ngModel)]="newProd.categoryId">
                       <option *ngFor="let c of allCategories" [value]="c.id">{{c.name}}</option>
                    </select>
                 </div>
                 <div class="col-6">
                    <label class="form-label fw-semibold small text-uppercase text-muted">Price (₹)</label>
                    <input type="number" class="form-control bg-light border-0"
                           [(ngModel)]="newProd.price" placeholder="99" required>
                 </div>
               </div>
               <div class="mt-3 p-3 bg-light rounded border" *ngIf="saveError">
                 <small class="text-danger"><i class="fa fa-exclamation-circle me-1"></i>{{saveError}}</small>
               </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-light fw-semibold" (click)="cancelAdd()">Cancel</button>
              <button type="button" class="btn btn-primary fw-bold px-4"
                      (click)="saveProduct()" [disabled]="isSaving">
                <span *ngIf="isSaving"><i class="fa fa-spinner fa-spin me-1"></i>Saving...</span>
                <span *ngIf="!isSaving"><i class="fa fa-check me-1"></i>Save Product</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AdminComponent {
  productService = inject(ProductService);

  allCategories: Category[] = [];
  showAddModal = false;
  isSaving = false;
  saveError = '';
  newProd = { name: '', description: '', imageUrl: '', categoryId: 0, price: 99 };

  ngOnInit() { this.loadData(); }

  loadData() {
    this.productService.getCategories().subscribe(res => {
      this.allCategories = res;
      if (this.newProd.categoryId === 0 && res.length > 0) {
        this.newProd.categoryId = res[0].id;
      }
    });
  }

  cancelAdd() {
    this.showAddModal = false;
    this.saveError = '';
    this.newProd = { name: '', description: '', imageUrl: '', categoryId: this.allCategories[0]?.id || 0, price: 99 };
  }

  deleteProduct(id: number) {
    if (confirm('Delete this product permanently?')) {
      this.productService.deleteProduct(id).subscribe({
        next: () => this.loadData(),
        error: () => alert('Delete failed. The product may have existing orders.')
      });
    }
  }

  saveProduct() {
    this.saveError = '';
    if (!this.newProd.name.trim() || !this.newProd.description.trim() || !this.newProd.imageUrl.trim()) {
      this.saveError = 'All fields are required.';
      return;
    }
    if (!this.newProd.price || this.newProd.price <= 0) {
      this.saveError = 'Please enter a valid price.';
      return;
    }

    this.isSaving = true;
    const payload = {
      name: this.newProd.name.trim(),
      description: this.newProd.description.trim(),
      imageUrl: this.newProd.imageUrl.trim(),
      categoryId: parseInt(this.newProd.categoryId as any),
      price: Number(this.newProd.price)
    };

    this.productService.addProduct(payload).subscribe({
      next: () => {
        this.isSaving = false;
        this.cancelAdd();
        this.loadData();
      },
      error: (err) => {
        this.isSaving = false;
        this.saveError = err?.error?.message || 'Failed to save. Check your token and try again.';
      }
    });
  }
}
