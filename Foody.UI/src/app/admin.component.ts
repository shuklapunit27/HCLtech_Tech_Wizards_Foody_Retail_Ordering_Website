import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService, Product, Category } from './services';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-5">
      <h2 class="fw-bold mb-4">Catalog Dashboard</h2>
      
      <div class="d-flex justify-content-between mb-4">
         <h4 class="fw-semibold">Managing {{allCategories.length}} Categories</h4>
         <button class="btn btn-primary fw-bold px-4 rounded-3" (click)="showAddModal=true"><i class="fa fa-plus me-2"></i> Add Product</button>
      </div>

      <div class="card border-0 shadow-sm mb-4" *ngFor="let cat of allCategories">
         <div class="card-header bg-white py-3 border-bottom-0">
             <h5 class="mb-0 fw-bold">{{cat.name}} ({{cat.products.length}} Items)</h5>
         </div>
         <div class="card-body bg-light p-0">
            <table class="table table-hover mb-0">
               <thead class="table-light">
                  <tr>
                     <th class="ps-4">ID</th>
                     <th>Image</th>
                     <th>Name / Description</th>
                     <th>Variants</th>
                     <th class="text-end pe-4">Actions</th>
                  </tr>
               </thead>
               <tbody>
                  <tr *ngFor="let p of cat.products">
                     <td class="ps-4 align-middle fw-bold text-muted">#{{p.id}}</td>
                     <td class="align-middle">
                        <img [src]="p.imageUrl" [alt]="p.name" class="rounded border" style="width: 50px; height: 50px; object-fit: cover;">
                     </td>
                     <td class="align-middle">
                        <div class="fw-bold">{{p.name}}</div>
                        <div class="small text-muted text-truncate" style="max-width: 200px;">{{p.description}}</div>
                     </td>
                     <td class="align-middle">
                        <span class="badge bg-white text-dark border me-1" *ngFor="let v of p.variants">
                           {{v.size}}: ₹{{v.price}} ({{v.stockQuantity}} left)
                        </span>
                     </td>
                     <td class="text-end align-middle pe-4">
                        <button class="btn btn-sm btn-outline-danger rounded-3" (click)="deleteProduct(p.id)"><i class="fa fa-trash"></i> Delete</button>
                     </td>
                  </tr>
               </tbody>
            </table>
         </div>
      </div>

      <!-- Add Product Modal -->
      <div class="position-fixed top-0 start-0 w-100 h-100 bg-dark" style="z-index: 1040; opacity: 0.5;" *ngIf="showAddModal"></div>
      
      <div class="modal fade show d-block" tabindex="-1" style="z-index: 1050" *ngIf="showAddModal">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content border-0 shadow">
            <div class="modal-header border-bottom-0 pb-0">
              <h5 class="modal-title fw-bold fs-4">Add New Product</h5>
              <button type="button" class="btn-close shadow-none" (click)="showAddModal=false"></button>
            </div>
            <div class="modal-body py-4">
               <div class="mb-3">
                  <label class="form-label text-muted fw-bold small text-uppercase">Name</label>
                  <input type="text" class="form-control bg-light border-0" [(ngModel)]="newProd.name" placeholder="E.g. Cheese Pizza" required>
               </div>
               <div class="mb-3">
                  <label class="form-label text-muted fw-bold small text-uppercase">Description</label>
                  <input type="text" class="form-control bg-light border-0" [(ngModel)]="newProd.description" placeholder="Short description" required>
               </div>
               <div class="mb-3">
                  <label class="form-label text-muted fw-bold small text-uppercase">Image URL</label>
                  <input type="text" class="form-control bg-light border-0" [(ngModel)]="newProd.imageUrl" placeholder="https://..." required>
               </div>
               <div class="row">
                 <div class="col-6 mb-3">
                    <label class="form-label text-muted fw-bold small text-uppercase">Category</label>
                    <select class="form-select bg-light border-0" [(ngModel)]="newProd.categoryId">
                       <option *ngFor="let c of allCategories" [value]="c.id">{{c.name}}</option>
                    </select>
                 </div>
                 <div class="col-6 mb-3">
                    <label class="form-label text-muted fw-bold small text-uppercase">Price (Standard Size)</label>
                    <input type="number" class="form-control bg-light border-0" [(ngModel)]="newProd.price" required>
                 </div>
               </div>
            </div>
            <div class="modal-footer border-top-0 pt-0">
              <button type="button" class="btn btn-light fw-bold" (click)="showAddModal=false">Cancel</button>
              <button type="button" class="btn btn-primary fw-bold text-white px-4" (click)="saveProduct()">Save Product</button>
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
  newProd = { name: '', description: '', imageUrl: '', categoryId: 1, price: 99 };

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.productService.getCategories().subscribe(res => {
      this.allCategories = res;
      if(this.allCategories.length > 0 && this.newProd.categoryId === 1) {
          this.newProd.categoryId = this.allCategories[0].id;
      }
    });
  }

  deleteProduct(id: number) {
    if (confirm('Are you sure you want to delete this product?')) {
       this.productService.deleteProduct(id).subscribe(() => {
          this.loadData();
       });
    }
  }

  saveProduct() {
     if (!this.newProd.name || !this.newProd.description || !this.newProd.imageUrl) {
        alert("Please fill all fields.");
        return;
     }

     const payload = {
        name: this.newProd.name,
        description: this.newProd.description,
        imageUrl: this.newProd.imageUrl,
        categoryId: parseInt(this.newProd.categoryId as any),
        price: this.newProd.price
     };

     this.productService.addProduct(payload).subscribe(() => {
        this.showAddModal = false;
        this.loadData();
        this.newProd = { name: '', description: '', imageUrl: '', categoryId: this.allCategories[0]?.id || 1, price: 99 };
     });
  }
}
