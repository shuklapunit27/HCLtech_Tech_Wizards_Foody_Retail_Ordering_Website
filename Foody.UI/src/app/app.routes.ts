import { Routes } from '@angular/router';
import { CatalogComponent }  from './features/customer/catalog.component';
import { CheckoutComponent } from './features/customer/checkout.component';
import { HistoryComponent }  from './features/customer/history.component';
import { AuthComponent }     from './features/auth/auth.component';
import { AdminComponent }    from './features/admin/admin.component';
import { authGuard }         from './features/auth/auth.guard';
import { adminGuard, customerOnlyGuard } from './features/admin/admin.guard';

export const routes: Routes = [
  { path: '',            component: CatalogComponent },
  { path: 'login',       component: AuthComponent },
  { path: 'auth',        component: AuthComponent },   // legacy alias
  { path: 'checkout',    component: CheckoutComponent, canActivate: [customerOnlyGuard] },
  { path: 'order-history', component: HistoryComponent, canActivate: [authGuard] },
  { path: 'history',     component: HistoryComponent,  canActivate: [authGuard] }, // legacy alias
  { path: 'admin',       component: AdminComponent,    canActivate: [authGuard, adminGuard] },
  { path: '**',          redirectTo: '' }
];
