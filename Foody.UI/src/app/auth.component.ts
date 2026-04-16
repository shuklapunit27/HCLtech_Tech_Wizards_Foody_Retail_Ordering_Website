import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from './services';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="row pt-5">
      <div class="col-md-6 col-lg-4 mx-auto">
        <div class="card shadow-sm border-0">
          <div class="card-body p-4">
            <h3 class="card-title text-center mb-4 fw-bold text-primary">{{isLogin ? 'Welcome Back' : 'Create Account'}}</h3>
            <form (ngSubmit)="submit()">
                <div class="mb-3" *ngIf="!isLogin">
                  <label class="form-label text-muted fw-bold small text-uppercase">Name</label>
                  <input type="text" class="form-control bg-light border-0 py-2" [(ngModel)]="name" name="name" placeholder="John Doe">
                </div>
                <div class="mb-3">
                  <label class="form-label fw-bold small text-muted text-uppercase">Email</label>
                  <input type="email" class="form-control bg-light border-0 py-2" [(ngModel)]="email" name="email" required>
                </div>
                <div class="mb-3">
                  <label class="form-label fw-bold small text-muted text-uppercase">Password</label>
                  <input type="password" class="form-control bg-light border-0 py-2" [(ngModel)]="password" name="password" required>
                </div>

                <div class="mb-4" *ngIf="isLogin">
                  <label class="form-label text-muted fw-bold small text-uppercase">Role</label>
                  <select class="form-select bg-light border-0 py-2" [(ngModel)]="role" name="role">
                     <option value="Customer">Customer</option>
                     <option value="Admin">Admin</option>
                  </select>
                </div>
                
                <button type="submit" class="btn btn-primary w-100 py-2 fw-bold text-white fs-5">
                  {{ isLogin ? 'LOGIN' : 'CREATE ACCOUNT' }}
                </button>

                <div class="text-center mt-3">
                  <a href="javascript:void(0)" class="text-decoration-none text-muted" (click)="isLogin = !isLogin">
                    {{isLogin ? 'Need an account? Register' : 'Already have an account? Login'}}
                  </a>
                </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AuthComponent {
  isLogin = true;
  name = '';
  email = '';
  password = '';
  role = 'Customer';
  
  auth = inject(AuthService);
  router = inject(Router);

  submit() {
    if (this.isLogin) {
      // simulate login passing role to backend
      fetch('http://localhost:5142/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: this.email, password: this.password })
      })
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(data => {
        this.auth.setSession(data.user, data.token);
        if(data.user.role === 'Admin') this.router.navigate(['/admin']);
        else this.router.navigate(['/']);
      })
      .catch(() => alert('Invalid login'));
    } else {
      fetch('http://localhost:5142/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: this.name, email: this.email, password: this.password, role: this.role })
      })
      .then(r => r.json())
      .then(() => {
        alert('Registration successful - Customer account created.');
        this.isLogin = true;
      });
    }
  }
}
