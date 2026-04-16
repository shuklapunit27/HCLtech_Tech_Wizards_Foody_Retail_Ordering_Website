import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../../core/services';

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.currentUser()?.role === 'Admin') {
    return true;
  }

  router.navigate(['/']);
  return false;
};

/** Blocks Admins from customer-only pages (checkout, order-history) */
export const customerOnlyGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const user = auth.currentUser();

  if (!user) {
    router.navigate(['/login']);
    return false;
  }

  if (user.role === 'Admin') {
    router.navigate(['/admin']);
    return false;
  }

  return true;
};
